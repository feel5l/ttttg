import { useState } from 'react';
import { ExternalLink, FlaskConical, Maximize2, X } from 'lucide-react';

interface Props {
  url: string;
  previewSrc?: string;
  lessonTitle: string;
  grade?: string;
}

export default function SimulationLauncher({ url, previewSrc, lessonTitle, grade }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <section className="sim-launcher" aria-label="مختبر المحاكاة التفاعلية">
        <div className="sim-launcher-top">
          <span className="sim-launcher-icon"><FlaskConical size={22} strokeWidth={1.7} /></span>
          <div className="sim-launcher-meta">
            <span className="section-kicker sim-kicker">
              مختبر تفاعلي <span>/</span> تجارب ومحاكاة
              {grade && <span className="sim-grade-badge">{grade === 'خامس' ? 'الصف الخامس' : 'الصف الثالث'}</span>}
            </span>
            <h3 className="sim-title">تجارب المحاكاة العلمية</h3>
            <p className="sim-desc">
              محاكاة بصرية تفاعلية لمفاهيم «{lessonTitle}» — اختر المتغير وشاهد نتيجته لحظيًا.
              الرسوم تمثيلية تعليمية؛ لا تمثل قياسات حقيقية.
            </p>
          </div>
        </div>

        {previewSrc && (
          <div className="sim-preview-wrap">
            <img src={previewSrc} alt={`معاينة محاكاة ${lessonTitle}`} className="sim-preview-img" />
            <div className="sim-preview-overlay">
              <FlaskConical size={28} />
              <span>اضغط لفتح التجربة</span>
            </div>
          </div>
        )}

        <div className="sim-actions">
          <button className="sim-open-btn" onClick={() => setOpen(true)}>
            <FlaskConical size={18} />
            فتح مختبر المحاكاة
          </button>
          <a className="sim-external-link" href={url} target="_blank" rel="noreferrer">
            <ExternalLink size={15} />
            نافذة مستقلة
          </a>
        </div>
        <p className="sim-note">
          الرسوم ثنائية الأبعاد متحركة — ليست محاكاة فيزيائية كمية. تعمل دون اتصال بعد تحميل الصفحة.
        </p>
      </section>

      {open && (
        <div className="sim-modal" role="dialog" aria-modal="true" aria-label={`محاكاة ${lessonTitle}`}>
          <div className="sim-modal-bar">
            <span className="sim-modal-title">
              <FlaskConical size={16} />
              {lessonTitle}
              {grade && <em>{grade === 'خامس' ? ' — الصف الخامس' : ' — الصف الثالث'}</em>}
            </span>
            <div className="sim-modal-controls">
              <a href={url} target="_blank" rel="noreferrer" className="sim-modal-btn" title="فتح في نافذة جديدة">
                <ExternalLink size={16} />
              </a>
              <button className="sim-modal-btn" onClick={() => setOpen(false)} aria-label="إغلاق">
                <X size={18} />
              </button>
            </div>
          </div>
          <iframe
            src={url}
            title={`محاكاة ${lessonTitle}`}
            className="sim-iframe"
            allow="fullscreen"
            loading="lazy"
          />
        </div>
      )}
    </>
  );
}
