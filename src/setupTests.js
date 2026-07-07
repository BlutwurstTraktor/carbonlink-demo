import "@testing-library/jest-dom";
import { TOUR_SEEN_KEY } from "./data.js";

// Tour-Auto-Start unterdrücken, damit bestehende Tests nicht vom Overlay
// überlagert werden. Die GuidedTour-Tests steuern das Flag selber.
localStorage.setItem(TOUR_SEEN_KEY, "1");
