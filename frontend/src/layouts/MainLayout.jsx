import { useState } from "react";
import { Outlet, Link, NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Menu, X, LogOut } from "lucide-react";
import { useAuth } from "../context/useAuth";
import LanguageSwitcher from "../components/LanguageSwitcher";
import FooterStatus from "../components/FooterStatus";
import Logo from "../components/Logo";

const navClass = ({ isActive }) => (isActive ? "active" : "");

function MainLayout() {
  const { t } = useTranslation();
  const { isAuthenticated, user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);
  const dashboardPath = user ? `/${user.role}/dashboard` : "/";

  return (
    <div>
      <a href="#main-content" className="skip-link">
        {t("nav.skipToContent")}
      </a>

      <header className="site-header">
        <div className="container inner">
          <Link to="/" className="brand" onClick={close}>
            <Logo />
            <span>{t("nav.brand")}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label={t("nav.toggleMenu")}
            className="nav-toggle secondary"
          >
            {menuOpen ? (
              <X size={22} aria-hidden="true" />
            ) : (
              <Menu size={22} aria-hidden="true" />
            )}
          </button>

          <nav
            className={`main-nav ${menuOpen ? "open" : ""}`}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "var(--space-2)",
              flexWrap: "wrap",
            }}
          >
            <NavLink to="/about" onClick={close} className={navClass}>
              {t("nav.about")}
            </NavLink>
            <NavLink to="/how-it-works" onClick={close} className={navClass}>
              {t("nav.howItWorks")}
            </NavLink>
            <NavLink to="/contact" onClick={close} className={navClass}>
              {t("nav.contact")}
            </NavLink>
            <LanguageSwitcher />
            {!isAuthenticated && (
              <NavLink to="/login" onClick={close} className={navClass}>
                {t("nav.login")}
              </NavLink>
            )}
            {isAuthenticated && (
              <>
                <NavLink
                  to={dashboardPath}
                  onClick={close}
                  className={navClass}
                >
                  {t("home2.goDashboard")}
                </NavLink>
                <button
                  type="button"
                  className="secondary"
                  onClick={() => {
                    logout();
                    close();
                  }}
                >
                  <LogOut size={16} aria-hidden="true" /> {t("common.logout")}
                </button>
              </>
            )}
          </nav>
        </div>
      </header>

      <main
        id="main-content"
        className="container"
        style={{ padding: "var(--space-5) 0" }}
      >
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div
                className="brand"
                style={{ color: "#fff", marginBottom: "var(--space-2)" }}
              >
                <Logo size={32} /> <span>{t("nav.brand")}</span>
              </div>
              <p className="text-muted">{t("footer.tagline")}</p>
            </div>
            <div>
              <h4>{t("footer.quickLinks")}</h4>
              <ul>
                <li>
                  <Link to="/about">{t("footer.about")}</Link>
                </li>
                <li>
                  <Link to="/how-it-works">{t("footer.howItWorks")}</Link>
                </li>
                <li>
                  <Link to="/contact">{t("footer.contact")}</Link>
                </li>
              </ul>
            </div>
            <div>
              <h4>{t("footer.forPatients")}</h4>
              <ul>
                <li>
                  <Link to="/patient/doctors">{t("footer.findDoctor")}</Link>
                </li>
                <li>
                  <Link to="/patient/ai-assistant">
                    {t("footer.aiAssessment")}
                  </Link>
                </li>
                <li>
                  <Link to="/patient/appointments">
                    {t("footer.appointments")}
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4>{t("footer.forDoctors")}</h4>
              <ul>
                <li>
                  <Link to="/register/doctor">
                    {t("footer.doctorRegistration")}
                  </Link>
                </li>
                <li>
                  <Link to="/login">{t("footer.doctorLogin")}</Link>
                </li>
              </ul>
              <h4 style={{ marginTop: "var(--space-3)" }}>
                {t("footer.languagesHeading")}
              </h4>
              <p className="text-muted">English · हिंदी · ਪੰਜਾਬੀ</p>
            </div>
          </div>
          <div className="footer-bottom">
            <span className="text-muted">
              © {new Date().getFullYear()} {t("nav.brand")} —{" "}
              {t("footer.disclaimer")}
            </span>
            <FooterStatus />
          </div>
        </div>
      </footer>
    </div>
  );
}

export default MainLayout;
