import React, { useEffect, useMemo, useState } from 'react';
import { profile, sections } from './data.js';

function Section({ title, children, id }) {
  return (
    <section className="section-card" id={id || title.toLowerCase().replace(/\s+/g, '-') }>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function Badge({ label }) {
  return <span className="badge">{label}</span>;
}

function App() {
  const [theme, setTheme] = useState('dark');
  const [activity, setActivity] = useState([]);
  const [stats, setStats] = useState(null);
  const [activityMessage, setActivityMessage] = useState('Loading GitHub activity...');
  const [statsMessage, setStatsMessage] = useState('Loading GitHub stats...');
  const [contact, setContact] = useState({ name: '', email: '', message: '' });
  const [formStatus, setFormStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const storedTheme = localStorage.getItem('portfolio-theme');
    if (storedTheme) {
      setTheme(storedTheme);
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('portfolio-theme', theme);
  }, [theme]);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`https://api.github.com/users/${profile.githubUsername}/events/public`, {
      signal: controller.signal
    })
      .then((res) => {
        if (!res.ok) throw new Error('Unable to fetch GitHub activity');
        return res.json();
      })
      .then((data) => {
        const events = Array.isArray(data) ? data.slice(0, 6) : [];
        if (!events.length) {
          setActivityMessage('No recent public activity found.');
          return;
        }
        setActivity(events);
      })
      .catch(() => setActivityMessage('Could not load GitHub activity.'));

    fetch(`https://api.github.com/users/${profile.githubUsername}`, {
      signal: controller.signal
    })
      .then((res) => {
        if (!res.ok) throw new Error('Unable to fetch GitHub stats');
        return res.json();
      })
      .then((data) => {
        setStats({
          repos: data.public_repos,
          followers: data.followers,
          following: data.following,
          gists: data.public_gists
        });
      })
      .catch(() => setStatsMessage('Could not load GitHub stats.'));

    return () => controller.abort();
  }, []);

  const isFormDisabled = useMemo(
    () => submitting || !contact.name || !contact.email || !contact.message,
    [contact, submitting]
  );

  const handleInput = (event) => {
    const { name, value } = event.target;
    setContact((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isFormDisabled) {
      return;
    }

    setSubmitting(true);
    setFormStatus(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contact)
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to send message.');
      }

      setFormStatus({ type: 'success', message: 'Message sent successfully. I will get back to you soon!' });
      setContact({ name: '', email: '', message: '' });
    } catch (error) {
      setFormStatus({ type: 'error', message: error.message || 'Could not send your message.' });
    } finally {
      setSubmitting(false);
    }
  };

  const formatActivity = (event) => {
    const type = event.type.replace('Event', '');
    const repo = event.repo?.name || 'Unknown repo';

    const verb = {
      Push: 'Pushed to',
      PullRequest: event.payload?.action ? `${event.payload.action} pull request in` : 'Opened pull request in',
      Issues: event.payload?.action ? `${event.payload.action} issue in` : 'Created issue in',
      Watch: 'Starred',
      Fork: 'Forked',
      Create: `Created ${event.payload?.ref_type || 'resource'} in`
    }[type] || type;

    return `${verb} ${repo}`;
  };

  return (
    <div className="page-shell">
      <header className="hero-panel">
        <div>
          <div className="hero-top-row">
            <span className="eyebrow">Hi, I’m</span>
            <button
              className="theme-toggle"
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </button>
          </div>
          <h1>{profile.name}</h1>
          <p className="hero-copy">{profile.headline}</p>
          <div className="hero-actions">
            <a className="button-primary" href={profile.resumeUrl} target="_blank" rel="noreferrer">
              Download Resume
            </a>
            <a className="button-secondary" href="#contact">
              Contact Me
            </a>
          </div>
          <div className="hero-meta">
            <span>{profile.location}</span>
            <span>{profile.email}</span>
          </div>
        </div>
        <div className="hero-card">
          <div className="hero-card-inner">
            <p className="hero-tag">Editable portfolio content</p>
            <p>
              Everything is easy to change in <code>src/data.js</code>, <code>src/App.jsx</code>, and <code>src/styles.css</code>.
            </p>
          </div>
        </div>
      </header>

      <main className="main-grid">
        <section className="section-card intro-card" id="about">
          <h2>{sections.about.title}</h2>
          <p>{sections.about.description}</p>
        </section>

        <Section title={sections.projects.title} id="projects">
          <p className="project-instruction">Click the tiles to open a project</p>
          <div className="project-grid">
            {sections.projects.items.map((project) => (
              <a
                key={project.title}
                className="project-card"
                href={project.url}
                target="_blank"
                rel="noreferrer"
                aria-label={`View ${project.title}`}
              >
                <span className="project-title">{project.title}</span>
                <span className="project-description">{project.description}</span>
              </a>
            ))}
          </div>
        </Section>

        

        <Section title={sections.skills.title} id="skills">
          <div className="skill-grid">
            {sections.skills.items.map((skill) => (
              <Badge key={skill} label={skill} />
            ))}
          </div>
        </Section>

        <div className="info-grid">
          <Section title={sections.experience.title} id="experience">
            {sections.experience.items.map((item) => (
              <article className="info-card" key={item.title}>
                <h3>{item.title}</h3>
                <p className="info-meta">{item.company} · {item.date}</p>
                <p>{item.description}</p>
              </article>
            ))}
          </Section>

          <Section title={sections.education.title} id="education">
            {sections.education.items.map((item) => (
              <article className="info-card" key={item.title}>
                <h3>{item.title}</h3>
                <p className="info-meta">{item.subtitle} · {item.date}</p>
              </article>
            ))}
          </Section>
        </div>

        <Section title={sections.achievements.title} id="achievements">
          <ul>
            {sections.achievements.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Section>

        <Section title={sections.volunteer.title} id="volunteer">
          {sections.volunteer.items.map((item) => (
            <article className="info-card" key={item.title}>
              <h3>{item.title}</h3>
              <p className="info-meta">{item.organization} · {item.date}</p>
              <p>{item.description}</p>
            </article>
          ))}
        </Section>

        <Section title="Contact" id="contact">
          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <label htmlFor="name">Name</label>
              <input id="name" name="name" type="text" value={contact.name} onChange={handleInput} />
            </div>
            <div className="form-row">
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" value={contact.email} onChange={handleInput} />
            </div>
            <div className="form-row">
              <label htmlFor="message">Message</label>
              <textarea id="message" name="message" value={contact.message} onChange={handleInput} rows="5" />
            </div>
            <button className="button-primary" type="submit" disabled={isFormDisabled}>
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
            {formStatus ? (
              <p className={`form-status ${formStatus.type}`}>{formStatus.message}</p>
            ) : null}
          </form>
        </Section>

        <footer className="footer-panel">
          <div>{profile.name}</div>
          <div className="social-row">
            {profile.social.map((item) => (
              <a key={item.label} href={item.url} target="_blank" rel="noreferrer">
                {item.label}
              </a>
            ))}
          </div>
        </footer>
      </main>
    </div>
  );
}

export default App;
