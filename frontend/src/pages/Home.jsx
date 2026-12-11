import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Stethoscope,
  Video,
  Globe,
  Sparkles,
  FileText,
  Pill,
  ShieldCheck,
  Languages,
  Lock,
  MapPin,
  Mic,
  HeartPulse,
  Brain,
  Wind,
  Bone,
  Activity,
  Route,
  Wallet,
  CalendarX,
  FileX,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "../context/useAuth";
import ImageWithFallback from "../components/ImageWithFallback";
import HeroIllustration from "../components/HeroIllustration";
import FeatureCard from "../components/FeatureCard";

const FEATURES = [
  { n: 1, Icon: ShieldCheck, tone: "teal" },
  { n: 2, Icon: Video, tone: "blue" },
  { n: 3, Icon: Globe, tone: "mint" },
  { n: 4, Icon: Sparkles, tone: "lavender" },
  { n: 5, Icon: FileText, tone: "mustard" },
  { n: 6, Icon: Pill, tone: "coral" },
];
const PROBLEMS = [
  { n: 1, Icon: Route },
  { n: 2, Icon: Wallet },
  { n: 3, Icon: CalendarX },
  { n: 4, Icon: FileX },
];
const HIGHLIGHTS = [
  { key: "location", Icon: MapPin, tone: "blue", to: "/patient/nearby" },
  { key: "voice", Icon: Mic, tone: "teal", to: "/voice-assistant" },
  { key: "ai", Icon: Sparkles, tone: "lavender", to: "/patient/ai-assistant" },
  { key: "lang", Icon: Languages, tone: "mint", to: null },
];
const SPECIALTIES = [
  {
    key: "generalPhysician",
    value: "General Physician",
    Icon: Stethoscope,
    tone: "teal",
  },
  {
    key: "cardiologist",
    value: "Cardiologist",
    Icon: HeartPulse,
    tone: "coral",
  },
  { key: "neurologist", value: "Neurologist", Icon: Brain, tone: "lavender" },
  { key: "pulmonologist", value: "Pulmonologist", Icon: Wind, tone: "blue" },
  {
    key: "gastroenterologist",
    value: "Gastroenterologist",
    Icon: Pill,
    tone: "mustard",
  },
  {
    key: "dermatologist",
    value: "Dermatologist",
    Icon: Sparkles,
    tone: "mint",
  },
  { key: "orthopedic", value: "Orthopedic", Icon: Bone, tone: "blue" },
  {
    key: "endocrinologist",
    value: "Endocrinologist",
    Icon: Activity,
    tone: "coral",
  },
];
const STEPS = [1, 3, 4, 6, 7];

function Home() {
  const { t } = useTranslation();
  const { isAuthenticated, user } = useAuth();
  const isPatient = isAuthenticated && user?.role === "patient";
  const dashboardPath = user ? `/${user.role}/dashboard` : "/";
  const stripNumber = (s) => s.replace(/^\d+\.\s*/, "");

  return (
    <div>
      <section className="hero">
        <span className="hero-blob hero-blob-a" aria-hidden="true" />
        <span className="hero-blob hero-blob-b" aria-hidden="true" />
        <div className="hero-copy">
          <span className="badge-soft fade-in-up">
            <MapPin size={16} aria-hidden="true" /> {t("home2.badge")}
          </span>
          <h1 className="fade-in-up delay-1">{t("landing.heroTitle")}</h1>
          <p className="hero-sub fade-in-up delay-2">
            {t("landing.heroSubtitle")}
          </p>
          <div className="hero-actions fade-in-up delay-3">
            {isAuthenticated ? (
              <Link to={dashboardPath} className="btn lg">
                {t("home2.goDashboard")}
              </Link>
            ) : (
              <>
                <Link to="/register/patient" className="btn lg">
                  {t("landing.ctaPatient")}
                </Link>
                <Link to="/register/doctor" className="btn lg secondary">
                  {t("landing.ctaDoctor")}
                </Link>
              </>
            )}
          </div>
          <ul className="trust-list fade-in-up delay-3">
            <li>
              <ShieldCheck size={18} aria-hidden="true" /> {t("home2.trust1")}
            </li>
            <li>
              <Languages size={18} aria-hidden="true" /> {t("home2.trust2")}
            </li>
            <li>
              <Lock size={18} aria-hidden="true" /> {t("home2.trust3")}
            </li>
          </ul>
        </div>
        <div className="hero-visual fade-in-up delay-2">
          <ImageWithFallback
            src="/images/hero-nabha.jpg"
            alt={t("home2.illustrationAlt")}
            eager
            className="hero-photo"
            fallback={<HeroIllustration label={t("home2.illustrationAlt")} />}
          />
        </div>
      </section>

      <section className="section card">
        <h2>{t("landing.problemsHeading")}</h2>
        <p className="text-muted">{t("landing.problemsIntro")}</p>
        <ul className="problem-list">
          {PROBLEMS.map(({ n, Icon }) => (
            <li key={n}>
              <span className="icon-tile tone-coral" aria-hidden="true">
                <Icon size={22} />
              </span>
              <span>{t(`landing.problem${n}`)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="section">
        <h2>{t("landing.featuresHeading")}</h2>
        <div className="grid-features">
          {FEATURES.map(({ n, Icon, tone }, i) => (
            <FeatureCard
              key={n}
              icon={Icon}
              tone={tone}
              title={t(`landing.feature${n}Title`)}
              description={t(`landing.feature${n}Desc`)}
              delay={`delay-${(i % 3) + 1}`}
            />
          ))}
        </div>
      </section>

      <section className="section">
        <h2>{t("home2.highlightsHeading")}</h2>
        <div className="grid-2">
          {HIGHLIGHTS.map(({ key, Icon, tone, to }) => (
            <div key={key} className="card highlight">
              <span className={`icon-tile tone-${tone}`} aria-hidden="true">
                <Icon size={24} />
              </span>
              <h3>{t(`home2.${key}Title`)}</h3>
              <p className="text-muted">{t(`home2.${key}Body`)}</p>
              {to && (
                <Link to={to} className="link-cta">
                  {t("home2.learnMore")}{" "}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>{t("home2.specialtiesHeading")}</h2>
        <p className="text-muted">{t("home2.specialtiesIntro")}</p>
        <div className="grid-cards" style={{ marginTop: "var(--space-3)" }}>
          {SPECIALTIES.map(({ key, value, Icon, tone }) => (
            <Link
              key={key}
              to={
                isPatient
                  ? `/patient/doctors?specialization=${encodeURIComponent(value)}`
                  : "/register/patient"
              }
              className="card tile"
            >
              <span className={`icon-tile tone-${tone}`} aria-hidden="true">
                <Icon size={24} />
              </span>
              <span className="tile-title">{t(`home2.spec_${key}`)}</span>
              <ArrowRight size={18} aria-hidden="true" className="tile-arrow" />
            </Link>
          ))}
        </div>
      </section>

      <section className="section card">
        <h2>{t("howItWorks.title")}</h2>
        <ol
          className="steps horizontal"
          style={{ marginTop: "var(--space-4)" }}
        >
          {STEPS.map((n, i) => (
            <li key={n} className="step">
              <span className="step-num" aria-hidden="true">
                {i + 1}
              </span>
              <div>
                <strong>{stripNumber(t(`howItWorks.step${n}Title`))}</strong>
                <p className="text-muted" style={{ margin: "4px 0 0" }}>
                  {t(`howItWorks.step${n}Desc`)}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <p style={{ textAlign: "center", marginTop: "var(--space-4)" }}>
          <Link to="/how-it-works" className="btn secondary">
            {t("landing.howPreviewCta")}
          </Link>
        </p>
      </section>

      <section className="cta-band">
        <h2>{t("landing.finalCtaHeading")}</h2>
        <p style={{ marginTop: "var(--space-3)" }}>
          <Link
            to={isAuthenticated ? dashboardPath : "/register/patient"}
            className="btn lg secondary"
          >
            {isAuthenticated
              ? t("home2.goDashboard")
              : t("landing.finalCtaButton")}
          </Link>
        </p>
      </section>
    </div>
  );
}

export default Home;
