export default function SplashScreen({ fadingOut }) {
  return (
    <div
      className={`splash-screen ${fadingOut ? 'fade-out' : ''}`}
      role="status"
      aria-label="Loading Nandas Mart"
    >
      <div className="splash-frame">
        <img
          src="/images/splash-screen.png"
          alt="Nandas Mart — Agri Products | Soil & Plant Health | Farm Solutions"
          className="splash-full-img splash-img-mobile"
        />
        <img
          src="/images/splash-desktop.png"
          alt="Nandas Mart — Agri Products | Soil & Plant Health | Farm Solutions"
          className="splash-full-img splash-img-desktop"
        />
        <div className="splash-bottom-overlay">
          <div className="splash-dots" aria-hidden="true">
            <span className="splash-dot d1" />
            <span className="splash-dot d2" />
            <span className="splash-dot d3" />
          </div>
          <p className="splash-loading-text">Loading...</p>
        </div>
      </div>
    </div>
  );
}
