import { useLocation, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function PageNotFound() {
  const location = useLocation();
  const pageName = location.pathname.substring(1);
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#020617] text-slate-100">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="space-y-2">
          <h1 className="text-7xl font-heading font-bold text-gradient">404</h1>
          <div className="h-0.5 w-16 bg-cyan-400/40 mx-auto"></div>
        </div>
        <div className="space-y-3">
          <h2 className="text-2xl font-heading font-semibold">{t("notFound.title")}</h2>
          <p className="text-slate-400 leading-relaxed">
            {t("notFound.messageStart")}{" "}
            <span className="font-medium text-cyan-300">"{pageName}"</span>{" "}
            {t("notFound.messageEnd")}
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center px-5 py-2.5 text-sm font-medium text-cyan-200 border border-cyan-400/40 rounded-full hover:bg-cyan-400/10 transition-colors"
        >
          {t("notFound.backHome")}
        </Link>
      </div>
    </div>
  );
}
