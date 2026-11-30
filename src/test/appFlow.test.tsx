import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../App';

vi.mock('leaflet', () => {
  const noopLayer = {
    addTo: () => noopLayer,
    clearLayers: () => {},
    addLayer: () => {},
    setZIndex: () => {},
    on: () => noopLayer,
    setLatLng: () => {},
    getLatLng: () => ({ lat: 28.5355, lng: 77.21 }),
    bindTooltip: () => noopLayer,
  };
  return {
    default: {
      map: () => ({
        on: () => {},
        remove: () => {},
        invalidateSize: () => {},
        getCenter: () => ({ lat: 28.5355, lng: 77.21 }),
        getZoom: () => 15,
        latLngToContainerPoint: () => ({ x: 100, y: 100 }),
        flyTo: () => {},
      }),
      control: {
        zoom: () => ({ addTo: () => {} }),
        scale: () => ({ addTo: () => {} }),
      },
      layerGroup: () => noopLayer,
      GridLayer: {
        extend: () =>
          class {
            setZIndex() {}
          },
      },
      tileLayer: () => noopLayer,
      divIcon: () => ({}),
      marker: () => noopLayer,
      circle: () => noopLayer,
    },
  };
});

describe('SUNO full platform flows (A through I)', () => {
  it('Flow A -> B -> G -> D -> E -> H: First-launch language only, Snapchat-style camera+voice report, Community feed, Before/After slider, Private Activity', async () => {
    localStorage.clear();
    render(<App />);

    // Flow A: First-time user sees ONLY language selection
    expect(screen.getByText(/Choose your language/i)).toBeInTheDocument();
    expect(
      screen.getByText(/You can change this anytime in settings\./i),
    ).toBeInTheDocument();
    expect(screen.getByText(/हिन्दी/i)).toBeInTheDocument();
    expect(screen.getByText(/বাংলা/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));

    // Enters Map - Explore directly
    expect(screen.getByText(/Nearby Issues \(8\)/i)).toBeInTheDocument();

    // Flow B: Single CTA opens unified Camera + Mic dictation capture screen
    fireEvent.click(screen.getByRole('button', { name: /Report an issue/i }));
    const captureDialog = screen.getByRole('dialog', {
      name: /Camera and voice capture screen/i,
    });
    const captionInput = within(captureDialog).getByLabelText(
      /Dictate or type what is wrong/i,
    );
    fireEvent.change(captionInput, {
      target: {
        value:
          'Yahan road pe bahut bada pothole hai. Baarish mein paani bhar jaata hai aur raat ko dikhai nahi deta.',
      },
    });
    fireEvent.click(
      within(captureDialog).getByRole('button', { name: /Snap and review report/i }),
    );

    await waitFor(() => {
      expect(screen.getByText(/Confirm Before Publishing/i)).toBeInTheDocument();
    });

    expect(
      screen.getByText(/Published publicly as “Anonymous reporter”/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Mandir Marg/i }));
    const summaryBox = screen.getByLabelText(/AI-generated summary \(editable\)/i);
    fireEvent.change(summaryBox, {
      target: {
        value: 'Mandir Marg ke mod par gehra pothole hai, raat ko dikhai nahi deta.',
      },
    });

    fireEvent.click(screen.getByRole('button', { name: /Confirm report/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Done! Your report has been added to the map\./i),
      ).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Done - Back to Map/i }));

    const nav = within(
      screen.getByRole('navigation', { name: /Primary navigation/i }),
    );

    // Flow D & E: Community Witness feed + Before/After comparison slider
    fireEvent.click(nav.getByRole('button', { name: /Community/i }));
    expect(screen.getByText(/Community Witness/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Anonymous reporter/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /Before \/ After/i }));
    expect(
      screen.getByLabelText(/Before and after comparison slider/i),
    ).toBeInTheDocument();

    // Flow C/G: Private Activity shows user's report privately
    fireEvent.click(nav.getByRole('button', { name: /Activity/i }));
    expect(screen.getByText(/Private Activity/i)).toBeInTheDocument();
    expect(screen.getByText(/Submitted \(1\)/i)).toBeInTheDocument();

    // Flow I & Tutorial in Settings
    fireEvent.click(nav.getByRole('button', { name: /Settings/i }));
    expect(screen.getByText(/Privacy by Design/i)).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: /Open 3-Step Tutorial & Help/i }),
    );
    expect(screen.getByText(/1\. Speak/i)).toBeInTheDocument();
  });

  it('Flow C & H: Duplicate detection and Offline mode saves Pending Sync', async () => {
    localStorage.clear();
    localStorage.setItem('suno_language_chosen_v1', 'true');
    render(<App />);

    const nav = within(
      screen.getByRole('navigation', { name: /Primary navigation/i }),
    );

    // Open Settings -> enable Simulate Offline Mode
    fireEvent.click(nav.getByRole('button', { name: /Settings/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /Toggle simulated offline mode/i }),
    );
    expect(
      screen.getByText(/Offline mode - reports save locally as Pending Sync\./i),
    ).toBeInTheDocument();

    // Return to Map -> create a report offline -> saves as Pending Sync
    fireEvent.click(nav.getByRole('button', { name: /Map/i }));
    fireEvent.click(screen.getByRole('button', { name: /Report an issue/i }));
    const captureDialog = screen.getByRole('dialog', {
      name: /Camera and voice capture screen/i,
    });
    fireEvent.change(
      within(captureDialog).getByLabelText(/Dictate or type what is wrong/i),
      {
        target: {
          value: 'Shivalik Road pe bahut bada pothole hai, raat ko unsafe lagta hai.',
        },
      },
    );
    fireEvent.click(
      within(captureDialog).getByRole('button', { name: /Snap and review report/i }),
    );

    await waitFor(() => {
      expect(screen.getByText(/Confirm Before Publishing/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Shivalik Road/i }));
    expect(
      screen.getByText(
        /There's already a report near this location\. Is this the same problem\?/i,
      ),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Create separate report/i }),
    );
    fireEvent.click(screen.getByRole('button', { name: /Confirm report/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/No internet - saved locally as Pending Sync/i),
      ).toBeInTheDocument();
    });
  });

  it('Quick photo capture in unified screen enters Quick Snap Check and publishes directly', async () => {
    localStorage.clear();
    localStorage.setItem('suno_language_chosen_v1', 'true');
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Report an issue/i }));
    const captureDialog = screen.getByRole('dialog', {
      name: /Camera and voice capture screen/i,
    });
    const photoInput = within(captureDialog).getByLabelText(
      /Capture photo from device camera/i,
    );
    const mockPhoto = new File(['photo-bytes'], 'road-snap.jpg', {
      type: 'image/jpeg',
    });

    fireEvent.change(photoInput, { target: { files: [mockPhoto] } });

    await waitFor(() => {
      expect(within(captureDialog).getByAltText(/Captured issue frame/i)).toBeInTheDocument();
    });

    fireEvent.click(
      within(captureDialog).getByRole('button', { name: /Snap and review report/i }),
    );

    await waitFor(() => {
      expect(screen.getByText(/Quick Snap Check/i)).toBeInTheDocument();
    });

    const dialog = screen.getByRole('dialog', { name: /Report review screen/i });
    expect(within(dialog).getByText(/Captured photo evidence \(1\)/i)).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: /Drainage/i }));
    fireEvent.click(within(dialog).getByRole('button', { name: /Confirm report/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Done! Your report has been added to the map\./i),
      ).toBeInTheDocument();
    });
  });

  it('Switching language dynamically translates navigation, filters, categories, CTA, and headings across views', () => {
    localStorage.clear();
    render(<App />);

    fireEvent.click(screen.getByRole('radio', { name: /हिन्दी/i }));
    expect(screen.getByText(/अपनी भाषा चुनें/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /आगे बढ़ें/i }));

    expect(screen.getByText(/आस-पास की समस्याएं/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /समस्या रिपोर्ट करें/i })).toBeInTheDocument();
    const catBarHi = within(
      screen.getByRole('group', { name: /Filter map markers by category/i }),
    );
    expect(catBarHi.getByRole('button', { name: /सड़क/i })).toBeInTheDocument();

    const nav = within(
      screen.getByRole('navigation', { name: /Primary navigation/i }),
    );
    fireEvent.click(nav.getByRole('button', { name: /सेटिंग्स/i }));
    expect(screen.getByText(/इंटरफ़ेस भाषा/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /বাংলা/i }));
    expect(screen.getByText(/ইন্টারফেস ভাষা/i)).toBeInTheDocument();
    fireEvent.click(nav.getByRole('button', { name: /ম্যাপ/i }));
    expect(screen.getByRole('button', { name: /সমস্যা জানান/i })).toBeInTheDocument();
    const catBarBn = within(
      screen.getByRole('group', { name: /Filter map markers by category/i }),
    );
    expect(catBarBn.getByRole('button', { name: /রাস্তা/i })).toBeInTheDocument();
  });

  it('Pressing Report automatically starts speech recognition alongside camera and survives ambient pauses until shutter', async () => {
    localStorage.clear();
    localStorage.setItem('suno_language_chosen_v1', 'true');
    vi.useFakeTimers({ shouldAdvanceTime: true });

    const createdRecognitions: Array<{
      lang: string;
      continuous: boolean;
      interimResults: boolean;
      onresult: ((ev: unknown) => void) | null;
      onerror: ((ev: unknown) => void) | null;
      onend: (() => void) | null;
      start: ReturnType<typeof vi.fn>;
      stop: ReturnType<typeof vi.fn>;
      abort: ReturnType<typeof vi.fn>;
    }> = [];

    class MockSpeechRecognition {
      lang = '';
      continuous = false;
      interimResults = false;
      maxAlternatives = 1;
      onresult: ((ev: unknown) => void) | null = null;
      onerror: ((ev: unknown) => void) | null = null;
      onend: (() => void) | null = null;
      start = vi.fn();
      stop = vi.fn(() => {
        this.onend?.();
      });
      abort = vi.fn();
      constructor() {
        createdRecognitions.push(this);
      }
    }

    const getUserMediaMock = vi.fn().mockRejectedValue(new Error('No hardware cam in test'));
    Object.defineProperty(window, 'SpeechRecognition', {
      configurable: true,
      writable: true,
      value: MockSpeechRecognition,
    });
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: getUserMediaMock },
    });

    try {
      render(<App />);
      fireEvent.click(screen.getByRole('button', { name: /Report an issue/i }));

      const captureDialog = screen.getByRole('dialog', {
        name: /Camera and voice capture screen/i,
      });

      await waitFor(() => {
        expect(createdRecognitions.length).toBeGreaterThanOrEqual(1);
        expect(createdRecognitions[0].start).toHaveBeenCalledTimes(1);
      });

      // Combined request should have asked for video + audio together on Report click
      expect(getUserMediaMock.mock.calls[0]?.[0]).toMatchObject({
        video: expect.anything(),
        audio: expect.anything(),
      });
      expect(within(captureDialog).getAllByText(/Mic \+ Camera live/i).length).toBeGreaterThan(0);

      // Simulate an ambient pause ending the first recognition pass before the user speaks
      await act(async () => {
        createdRecognitions[0].onend?.();
        await vi.advanceTimersByTimeAsync(260);
      });

      expect(createdRecognitions.length).toBeGreaterThanOrEqual(2);
      expect(createdRecognitions[1].start).toHaveBeenCalledTimes(1);

      // User speaks now and presses shutter
      act(() => {
        createdRecognitions[1].onresult?.({
          resultIndex: 0,
          results: {
            length: 1,
            0: {
              isFinal: true,
              length: 1,
              0: { transcript: 'Main road pe bada pothole hai', confidence: 0.92 },
            },
          },
        });
      });

      await waitFor(() => {
        expect(
          within(captureDialog).getByLabelText(/Dictate or type what is wrong/i),
        ).toHaveValue('Main road pe bada pothole hai');
      });

      fireEvent.click(
        within(captureDialog).getByRole('button', { name: /Snap and review report/i }),
      );

      await waitFor(() => {
        expect(screen.getByText(/Confirm Before Publishing/i)).toBeInTheDocument();
      });
    } finally {
      vi.useRealTimers();
      delete (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition;
    }
  });

  it('Capturing a photo when complaint is already written moves straight to Confirm Before Publishing', async () => {
    localStorage.clear();
    localStorage.setItem('suno_language_chosen_v1', 'true');
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Report an issue/i }));
    const captureDialog = screen.getByRole('dialog', {
      name: /Camera and voice capture screen/i,
    });

    fireEvent.change(
      within(captureDialog).getByLabelText(/Dictate or type what is wrong/i),
      {
        target: {
          value: 'Nala blocked near Shivalik Chowk, paani road pe aa gaya hai.',
        },
      },
    );

    const photoInput = within(captureDialog).getByLabelText(
      /Capture photo from device camera/i,
    );
    const mockPhoto = new File(['photo-bytes'], 'blocked-drain.jpg', {
      type: 'image/jpeg',
    });
    fireEvent.change(photoInput, { target: { files: [mockPhoto] } });

    await waitFor(() => {
      expect(screen.getByText(/Confirm Before Publishing/i)).toBeInTheDocument();
    });
    const reviewDialog = screen.getByRole('dialog', {
      name: /Report review screen/i,
    });
    expect(
      within(reviewDialog).getByAltText(/Civic evidence photo 1/i),
    ).toBeInTheDocument();
  });

  it('Welcome page cycles animated multilingual greetings and updates on language selection', async () => {
    localStorage.clear();
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      render(<App />);
      const hero = screen.getByRole('region', {
        name: /Multilingual welcome greeting/i,
      });
      expect(within(hero).getByText('Hello')).toBeInTheDocument();

      await act(async () => {
        await vi.advanceTimersByTimeAsync(2300);
      });
      await waitFor(() => {
        expect(within(hero).getByText('नमस्ते')).toBeInTheDocument();
        expect(within(hero).getByText(/Namaste · Hindi/i)).toBeInTheDocument();
      });

      await act(async () => {
        await vi.advanceTimersByTimeAsync(2300);
      });
      await waitFor(() => {
        expect(within(hero).getByText('নমস্কার')).toBeInTheDocument();
        expect(within(hero).getByText(/Nomoshkar · Bengali/i)).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole('radio', { name: /தமிழ்/i }));
      await waitFor(() => {
        expect(within(hero).getByText('வணக்கம்')).toBeInTheDocument();
        expect(within(hero).getByText(/Vanakkam · Tamil/i)).toBeInTheDocument();
      });
    } finally {
      vi.useRealTimers();
    }
  });
});
