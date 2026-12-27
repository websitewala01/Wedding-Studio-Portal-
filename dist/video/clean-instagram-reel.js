(() => {

  if (customElements.get("clean-instagram-reel")) {
    return;
  }

  class CleanInstagramReel extends HTMLElement {

    static get observedAttributes() {
      return ["url", "zoom", "offset-x", "offset-y"];
    }

    connectedCallback() {
      this.render();
    }

    disconnectedCallback() {
      this.observer?.disconnect();
    }

    attributeChangedCallback(name) {
      if (!this.isConnected) return;

      if (name === "url") {
        this.render();
      } else {
        this.resizeFrame();
      }
    }

    parseInstagramURL(value) {
      try {
        const url = new URL(value.trim());

        const allowedHosts = [
          "instagram.com",
          "www.instagram.com",
          "m.instagram.com"
        ];

        if (
          !allowedHosts.includes(url.hostname) ||
          url.protocol !== "https:" ||
          url.username ||
          url.password ||
          url.port
        ) {
          return null;
        }

        const match = url.pathname.match(
          /^\/(?:reel|reels)\/([A-Za-z0-9_-]{4,64})\/?$/
        );

        if (!match) return null;

        return "https://www.instagram.com/reel/" +
          match[1] + "/";

      } catch {
        return null;
      }
    }

    resizeFrame() {
      if (!this.frame || !this.viewport) return;

      const width = this.viewport.clientWidth;
      if (!width) return;

      const baseWidth = 400;

      const readNumber = (name, fallback) => {
        const raw = this.getAttribute(name);
        if (raw === null || raw === "") return fallback;
        const value = Number(raw);
        return Number.isFinite(value) ? value : fallback;
      };

      const zoom = Math.min(
        2.6,
        Math.max(1, readNumber("zoom", 1.42))
      );

      const offsetX = readNumber("offset-x", 0);
      const offsetY = readNumber("offset-y", 54);

      const scale = width / baseWidth * zoom;

      const left =
        (width - baseWidth * scale) / 2
        + offsetX * scale;

      const top = -offsetY * scale;

      Object.assign(this.frame.style, {
        width: "400px",
        height: "1000px",
        left: left + "px",
        top: top + "px",
        transform: "scale(" + scale + ")"
      });
    }

    render() {
      this.observer?.disconnect();
      this.replaceChildren();

      const originalURL = this.parseInstagramURL(
        this.getAttribute("url") || ""
      );

      if (!originalURL) {
        this.textContent = "Reel unavailable";
        return;
      }

      this.viewport = document.createElement("div");
      this.viewport.className = "cir-viewport";

      this.frame = document.createElement("iframe");
      const frame=this.frame;
      const root=document.documentElement;
      if(root?.matches?.('.rws-intro-live,.rws-intro-wait')){
        const ready=new MutationObserver(()=>{
          if(root.matches('.rws-intro-live,.rws-intro-wait'))return;
          ready.disconnect();
          if(frame.isConnected)frame.src=originalURL+"embed/";
        });
        ready.observe(root,{attributes:true,attributeFilter:['class']});
      }else frame.src=originalURL+"embed/";
      this.frame.title = "Instagram Reel video";
      this.frame.loading = "eager";
      this.frame.allow =
        "autoplay; encrypted-media; fullscreen; picture-in-picture";
      this.frame.allowFullscreen = true;
      this.frame.referrerPolicy =
        "strict-origin-when-cross-origin";

      this.viewport.appendChild(this.frame);
      this.appendChild(this.viewport);

      const fallback = document.createElement("a");
      fallback.className = "cir-fallback";
      fallback.href = originalURL;
      fallback.target = "_blank";
      fallback.rel = "noopener noreferrer";
      fallback.textContent = "Open original Reel";
      this.appendChild(fallback);

      this.resizeFrame();

      this.observer = new ResizeObserver(() => {
        this.resizeFrame();
      });

      this.observer.observe(this.viewport);
    }
  }

  customElements.define(
    "clean-instagram-reel",
    CleanInstagramReel
  );
})();
