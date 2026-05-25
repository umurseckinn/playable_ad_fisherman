import finalScreen from "./generated-assets/final_screen.jpg";

type CTAOverlayProps = {
  headline?: string;
  ctaLabel?: string;
  onDownload: () => void;
};

export function CTAOverlay({ onDownload }: CTAOverlayProps) {
  return (
    <button
      type="button"
      onClick={onDownload}
      aria-label="Uygulama mağaza sayfasını aç"
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 20,
        padding: 0,
        border: "none",
        background: "#000000",
        cursor: "pointer",
        overflow: "hidden",
      }}
    >
      <img
        src={finalScreen}
        alt="The Boatman's Tale final ekranı"
        style={{
          width: "100%",
          height: "100%",
          display: "block",
          objectFit: "cover",
          objectPosition: "center",
          userSelect: "none",
        }}
      />
    </button>
  );
}
