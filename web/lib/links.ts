export const GITHUB_URL = "https://github.com/Rohit-209/GetPeek";

// Set this to the Chrome Web Store listing URL once it's live; every install
// button on the site switches over.
export const STORE_URL: string | null = null;

export const INSTALL_URL = STORE_URL ?? `${GITHUB_URL}#setup`;
export const INSTALL_LABEL = STORE_URL ? "Add to Chrome" : "Install from GitHub";
