export default function Footer() {
  const year = new Date().getFullYear();
  const hostname =
    typeof window !== "undefined" ? window.location.hostname : "";
  const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`;

  return (
    <footer
      className="border-t py-10 mt-auto"
      style={{
        background: "oklch(0.18 0.08 264)",
        borderColor: "oklch(0.3 0.08 264)",
      }}
    >
      <div className="container mx-auto px-4 lg:px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded overflow-hidden">
              <img
                src="/assets/generated/dignitysync-logo-transparent.dim_200x200.png"
                alt="DignitySync"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <p
                className="font-display font-bold text-sm"
                style={{ color: "oklch(0.82 0.16 68)" }}
              >
                DignitySync
              </p>
              <p
                className="text-[11px] font-body"
                style={{ color: "oklch(0.55 0.06 264)" }}
              >
                Restoring the Dignity of Learning
              </p>
            </div>
          </div>

          <div className="text-center">
            <p
              className="text-xs font-body"
              style={{ color: "oklch(0.5 0.06 264)" }}
            >
              Designed for first-generation scholars navigating English-medium
              higher education
            </p>
            <p
              className="text-xs font-body mt-1"
              style={{ color: "oklch(0.45 0.05 264)" }}
            >
              Powered by Bhashini NLTM · On-device SLM Privacy · RAG Glossary
            </p>
          </div>

          <div
            className="text-xs font-body text-right"
            style={{ color: "oklch(0.45 0.05 264)" }}
          >
            <p>
              © {year}. Built with ♥ using{" "}
              <a
                href={caffeineUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:opacity-80 transition-opacity"
                style={{ color: "oklch(0.65 0.1 68)" }}
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
