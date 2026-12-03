import { PreviewController } from "../../src/lib/main";

type Files = Record<string, string>;

declare global {
  interface Window {
    startPreview(baseUrl: string, files: Files): Promise<string>;
    mountPreview(url: string, id: string): void;
  }
}

// Starts a preview that serves `files` and resolves with the preview URL.
window.startPreview = (baseUrl, files) => {
  const controller = new PreviewController({
    baseUrl,
    getFileContent: (filepath) => {
      const content = files[filepath];
      if (content === undefined) {
        throw new Error(`File not found: ${filepath}`);
      }
      return content;
    },
  });
  return controller.initPreview();
};

// Shows a preview URL in a visible iframe with the given element id.
window.mountPreview = (url, id) => {
  const iframe = document.createElement("iframe");
  iframe.id = id;
  iframe.src = url;
  document.body.appendChild(iframe);
};
