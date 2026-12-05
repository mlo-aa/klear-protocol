// Self-hosted fonts: no request leaves the machine.
import "@fontsource/space-grotesk/400.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "../ui/tokens/tokens.css";

// Two routes, no router: "/" is the landing, "/app" the viewer. Each one loads its own CSS,
// because the viewer styles use global selectors, and only the viewer downloads the wasm codec.
const { pathname, search, hash } = window.location;
const viewer = pathname === "/app" || pathname.startsWith("/app/");

// Viewer links shared before the landing existed (/?caso=…) keep working.
if (!viewer && /[?&](caso|lang|parte)=/.test(search)) window.location.replace(`/app${search}${hash}`);
else if (viewer) void import("./viewer");
else void import("../landing");
