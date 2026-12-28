import React from 'react';
import { PROFILE } from '../data/profile';
import { SITE } from '../data/siteConfig';
import Seo from '../lib/SeoHead';
import { localePath, useLang, useUi } from '../lib/i18n';
import { attribution } from '../lib/ai/context';
import { introBookingUrl, sendLead } from '../lib/lead';
import { useFormProof } from '../lib/formProof';
import { LeadFields, validateFields, type LeadField } from '../components/LeadFields';

// The entry point for founders (pillar P5, and the English feeds): the
// LinkedIn line, the credential, and a short form that records the lead the
// same way /crecer and /geo do (lib/lead.ts), with ?r= attribution. The email
// stays as the alternative for anyone who would rather write.
//
// Indexed since 2026-09-24. It was noindex while it was a single mailto
// button, the thin-page pattern Search Console flagged; it now carries the
// offer, the proof and a form, and it is a destination the feeds link to.

const mailto = (subject: string) => `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}`;

const WorkWithMePage: React.FC = () => {
  const lang = useLang();
  const t = useUi().work;
  const l = useUi().lead;
  const [values, setValues] = React.useState<Record<string, string>>({});
  const [errors, setErrors] = React.useState<Record<string, string | undefined>>({});
  const [formError, setFormError] = React.useState('');
  const [hp, setHp] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  // The form is on screen from the start.
  const proof = useFormProof(!sent);

  React.useEffect(() => {
    attribution();
  }, []);

  const fields: LeadField[] = [
    { key: 'name', label: l.name, required: true, autoComplete: 'name' },
    { key: 'email', label: l.email, type: 'email', required: true, autoComplete: 'email' },
    { key: 'company', label: l.company, required: true, autoComplete: 'organization' },
    { key: 'website', label: l.website, type: 'url', autoComplete: 'url' },
    { key: 'stage', label: t.stageLabel, type: 'select', required: true, options: t.stages },
    { key: 'message', label: t.messageLabel, type: 'textarea', required: true, placeholder: t.messagePlaceholder },
  ];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateFields(fields, values, l);
    setErrors(errs);
    setFormError('');
    if (Object.keys(errs).length) {
      document.getElementById(`wwm-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    setBusy(true);
    const stage = t.stages.find(([v]) => v === values.stage);
    const r = await sendLead({
      page: 'work',
      path: localePath('/work-w-me', lang),
      lang,
      name: values.name ?? '',
      email: values.email ?? '',
      company: values.company,
      website: values.website,
      lines: [`Etapa: ${stage ? stage[1] : values.stage} [stage=${values.stage}]`, '', (values.message ?? '').trim()],
      hp,
      proof,
    });
    setBusy(false);
    if (r.ok) setSent(true);
    else setFormError(r.status === 429 ? l.errorRateLimit : l.errorGeneric);
  };

  return (
    <section className="aif">
      <Seo title={`${t.title} | ${SITE.name}`} description={t.description} path={localePath('/work-w-me', lang)} />
      <div className="aif-panel contact-layout">
        <div className="aif-step">
          <h1 className="aif-title">{t.phrase}</h1>
          <p className="aif-body">{t.credential}</p>

          <h2 className="aif-subtitle">{t.helpsKicker}</h2>
          <ul className="aif-points">
            {t.helps.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
        {sent ? (
          <div role="status" className="aif-step">
            <h2 className="aif-title">{t.sentTitle}</h2>
            <p className="aif-body">{t.sentBody}</p>
            <div className="aif-actions">
              <a className="aif-btn" href={introBookingUrl('work')} target="_blank" rel="noopener">
                {t.book}
              </a>
            </div>
          </div>
        ) : (
          <form noValidate onSubmit={submit} className="aif-step">
            <h2 className="aif-title aif-title--body">{t.formTitle}</h2>
            <p className="aif-meta">{t.standfirst}</p>
            <LeadFields
              idPrefix="wwm"
              fields={fields}
              values={values}
              errors={errors}
              optionalLabel={l.optional}
              onChange={(k, v) => {
                setValues((s) => ({ ...s, [k]: v }));
                if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
              }}
              hp={hp}
              onHp={setHp}
            />
            {formError ? (
              <p className="aif-error" role="alert">
                {formError}
              </p>
            ) : null}
            <div className="aif-actions">
              <button type="submit" className="aif-btn" disabled={busy}>
                {t.submit}
              </button>
              <span className="aif-meta">
                {t.orEmail}{' '}
                <a className="aif-link" href={mailto(t.mailSubject)}>
                  {PROFILE.email}
                </a>
              </span>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};

export default WorkWithMePage;
