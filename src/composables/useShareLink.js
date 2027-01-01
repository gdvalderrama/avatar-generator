import { onScopeDispose, ref } from "vue";

const MESSAGE_MS = 4000;

// Shares the page link, which holds the design. Uses the system share
// sheet where the browser has one (most phones), and copies the link
// everywhere else.
export function useShareLink({ nav = window.navigator, getUrl = () => window.location.href } = {}) {
  const canShare = typeof nav.share === "function";
  const message = ref("");
  const error = ref("");
  let timer;

  function showMessage(text) {
    message.value = text;
    clearTimeout(timer);
    timer = setTimeout(() => (message.value = ""), MESSAGE_MS);
  }

  async function share() {
    error.value = "";
    const url = getUrl();
    try {
      if (canShare) {
        await nav.share({ title: "My alpaca", url });
      } else {
        await nav.clipboard.writeText(url);
        showMessage("Link copied.");
      }
    } catch (err) {
      // The user closed the share sheet: nothing went wrong.
      if (err?.name === "AbortError") return;
      console.error(err);
      error.value = "Could not share the link. Copy it from the address bar instead.";
    }
  }

  onScopeDispose(() => clearTimeout(timer));

  return { canShare, share, message, error };
}
