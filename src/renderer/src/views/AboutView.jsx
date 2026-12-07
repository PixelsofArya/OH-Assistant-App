import React from 'react';

import bannerImg from '../assets/about-banner.png';
import avatarImg from '../assets/avatar.jpg';

const softBlue = '#5dbcd2';
const cardBg = '#111118';
const deepBg = '#0b0b10';
const borderColor = '#2a2a35';

// Update your creator profile, story, and links here
const CREATOR_INFO = {
  name: 'Call Me Art 91',
  role: 'Content Creator · Gamer · Developer',
  badge: 'Aryadeep Barai',
  bioItems: [
    {
      label: 'Who I Am',
      text: 'VTuber, gamer, and aspiring full-time content creator.'
    },
    {
      label: 'What I Do',
      text: 'Developer, video editor, and graphic designer. I love automating my setup and building custom tools for the community (even if my code sometimes makes my own life harder!).'
    },
    {
      label: 'Off-Screen',
      text: 'Huge fan of anime and reading manhwa.'
    },
    {
      label: 'The Playlist',
      text: 'Mostly synthwave, retro, and chill beats, but it constantly shifts with my mood.'
    }
  ],
  story: [
    'The journey of OH Assistant began in the simplest, most unexpected way: with a genuine love for Once Human. From the moment the game launched, I was completely hooked, spending over 500 hours exploring its world on Steam.',
    'Along the way, I started helping fellow players in-game by smelting Startrace Ore into Stardust Source. I loved being able to lend a hand, though it came with one funny catch. Every time someone asked how much fuel they needed for their ore, or how many ores they could smelt with the fuel they had, I found myself scrambling for a calculator to work out the math by hand.',
    'That was the spark. Why not build a quick calculator that could give players the answer instantly? There was just one small hurdle: I did not know how to code. Still, I had always been fascinated by AI and automation, so I turned to ChatGPT and decided to try anyway. Piece by piece, I built my very first calculator. Watching it actually work and seeing how much time it saved both me and the players I was helping, was an unforgettable feeling. Encouraged by that small victory, I went on to build another calculator for acid production.',
    'Before long, a bigger dream took shape. I wanted to gather all of these tools into one shared space so other players could reach them whenever they needed a hand. With a few images and some basic code, I managed to get a first website up and running. It was rough around the edges and struggled to adapt to different screens, and my head was brimming with ideas I did not yet have the skills to bring to life.',
    'A few months later, a little good fortune stepped in. I joined a new Once Human server and met a wonderful group of people who quickly became friends. As luck would have it, one of them was a web developer who had been dreaming of creating a tool hub for the game, too. We teamed up and poured our shared enthusiasm into the site, turning a humble side project into something genuinely helpful for the Once Human community.',
    'Eventually, our paths went in different directions, and it was hard to find anyone else able to volunteer their time to keep building it. Rather than letting the project fade away, I decided to carry the torch myself. I kept learning, tinkering, and refining every detail until I finally built a fast, interactive website and hosted it for free on Vercel, keeping it open and accessible to everyone.',
    'From there, one more idea came to life: turning the website into a dedicated desktop app, much like Discord, using Electron so it could sit right alongside the game. Even though Discord is finally moving over to Rust, I like to smile and think that one day, OH Assistant will keep growing and make that leap too.',
    'And that is how OH Assistant was born. What started as one player trying to save a few moments of math for friends has grown into a full companion built with care, bringing together alarms, calculators, guides, and more, all in one place for the community that inspired it.'
  ],
  appName: 'OH Assistant',
  links: [
    { label: 'YouTube', sub: 'Guides & Updates', url: 'https://www.youtube.com/@CallMeArt91', icon: '▶' },
    { label: 'Twitch', sub: 'Guides & Updates', url: 'https://www.twitch.tv/callmeart91', icon: '🎮' },
    { label: 'GitHub', sub: 'Source Code & Releases', url: 'https://github.com/PixelsofArya/OH-Assistant-App', icon: '⌘' },
    { label: 'Discord', sub: 'Community & Feedback', url: 'https://pixelsofarya.github.io/Whatever-you-clicked-on-is-coming-soon./', icon: '💬' },
    // { label: 'Support', sub: 'Buy Me a Coffee', url: 'https://pixelsofarya.github.io/Whatever-you-clicked-on-is-coming-soon./', icon: '☕' }
  ]
};

export default function AboutView() {
  const handleOpenLink = (url) => {
    if (window.api && window.api.openExternal) {
      window.api.openExternal(url);
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div
      style={{
        width: '100%',
        color: '#e0e0e0',
        paddingBottom: '30px',
        animation: 'fadeIn 0.3s ease'
      }}
    >
      {/* ========================================== */}
      {/* FULL-BLEED UPPER BANNER + AVATAR HEADER    */}
      {/* ========================================== */}
      <div style={{ position: 'relative', width: '100%', marginBottom: '20px' }}>
        {/* Full-Width Top Banner with smooth fade into background */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '320px',
            backgroundImage: bannerImg
              ? `url(${bannerImg})`
              : 'linear-gradient(135deg, #1b2838 0%, #131c28 50%, rgba(93, 188, 210, 0.28) 100%)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            WebkitMaskImage:
              'linear-gradient(to bottom, rgba(0, 0, 0, 1) 30%, rgba(0, 0, 0, 0) 100%)',
            maskImage:
              'linear-gradient(to bottom, rgba(0, 0, 0, 1) 30%, rgba(0, 0, 0, 0) 100%)',
            pointerEvents: 'none'
          }}
        />

        {/* Avatar & Name Row */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            maxWidth: '1000px',
            margin: '0 auto',
            padding: '215px 25px 0 25px',
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: 'flex-end',
            gap: '20px',
            flexWrap: 'wrap'
          }}
        >
          {/* Circular Creator Logo / Avatar */}
          <div
            style={{
              width: '132px',
              height: '132px',
              borderRadius: '50%',
              backgroundColor: deepBg,
              border: `3px solid ${softBlue}`,
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.65), 0 0 18px rgba(93, 188, 210, 0.18)',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            {avatarImg ? (
              <img
                src={avatarImg}
                alt={CREATOR_INFO.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <span
                style={{
                  fontSize: '34px',
                  fontWeight: 'bold',
                  color: softBlue,
                  letterSpacing: '1px',
                  userSelect: 'none'
                }}
              >
                ART
              </span>
            )}
          </div>

          {/* Creator Name, Badge & Role */}
          <div style={{ paddingBottom: '12px', flex: 1, minWidth: '220px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <h2 style={{ margin: 0, color: '#fff', fontSize: '26px', lineHeight: '1.2' }}>
                {CREATOR_INFO.name}
              </h2>

              <span
                style={{
                  backgroundColor: 'rgba(93, 188, 210, 0.12)',
                  color: softBlue,
                  border: `1px solid ${softBlue}`,
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  letterSpacing: '0.5px'
                }}
              >
                {CREATOR_INFO.badge}
              </span>
            </div>

            <div style={{ fontSize: '13px', color: softBlue, fontWeight: 'bold', marginTop: '6px' }}>
              {CREATOR_INFO.role}
            </div>
          </div>
        </div>
      </div>

      {/* ========================================== */}
      {/* STACKED CARDS: BIO + STORY + LINKS         */}
      {/* ========================================== */}
      <div
        style={{
          maxWidth: '1000px',
          margin: '0 auto',
          padding: '0 25px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}
      >
        {/* BIO CARD (UNDER AVATAR) */}
        <div
          style={{
            backgroundColor: cardBg,
            borderRadius: '12px',
            padding: '24px',
            border: `1px solid ${borderColor}`
          }}
        >
          <h3 style={{ marginTop: 0, marginBottom: '14px', color: '#fff', fontSize: '17px' }}>
            About Me
          </h3>

          <ul
            style={{
              margin: 0,
              padding: 0,
              listStyle: 'none',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}
          >
            {CREATOR_INFO.bioItems.map((item) => (
              <li
                key={item.label}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  fontSize: '14px',
                  lineHeight: '1.6',
                  color: '#ccc'
                }}
              >
                <span
                  style={{
                    color: softBlue,
                    fontWeight: 'bold',
                    lineHeight: '1.6',
                    flexShrink: 0
                  }}
                >
                  •
                </span>
                <span>
                  <strong style={{ color: '#fff' }}>{item.label}:</strong> {item.text}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* STORY SECTION */}
        <div
          style={{
            backgroundColor: cardBg,
            borderRadius: '12px',
            padding: '24px',
            border: `1px solid ${borderColor}`
          }}
        >
          <h3
            style={{
              marginTop: 0,
              marginBottom: '16px',
              paddingBottom: '12px',
              borderBottom: `1px solid ${borderColor}`,
              color: softBlue,
              fontSize: '17px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <span>📖</span> The Story Behind OH Assistant
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {CREATOR_INFO.story.map((paragraph, idx) => (
              <p
                key={idx}
                style={{
                  margin: 0,
                  color: '#bbb',
                  fontSize: '14px',
                  lineHeight: '1.75'
                }}
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        {/* LINKS & COMMUNITY */}
        <div
          style={{
            backgroundColor: cardBg,
            borderRadius: '12px',
            padding: '24px',
            border: `1px solid ${borderColor}`
          }}
        >
          <h3 style={{ marginTop: 0, marginBottom: '16px', color: '#fff', fontSize: '17px' }}>
            Links & Community
          </h3>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
              gap: '12px'
            }}
          >
            {CREATOR_INFO.links.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleOpenLink(item.url)}
                style={{
                  backgroundColor: deepBg,
                  border: `1px solid ${borderColor}`,
                  borderRadius: '10px',
                  padding: '14px 16px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = softBlue;
                  e.currentTarget.style.backgroundColor = '#14141f';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = borderColor;
                  e.currentTarget.style.backgroundColor = deepBg;
                }}
              >
                <span style={{ fontSize: '18px', color: softBlue }}>{item.icon}</span>
                <div>
                  <div style={{ color: '#fff', fontWeight: 'bold', fontSize: '14px' }}>
                    {item.label}
                  </div>
                  <div style={{ color: '#777', fontSize: '12px', marginTop: '2px' }}>
                    {item.sub}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* DISCLAIMER */}
        <div
          style={{
            backgroundColor: deepBg,
            border: `1px dashed ${borderColor}`,
            borderRadius: '10px',
            padding: '16px 20px',
            fontSize: '12px',
            color: '#777',
            lineHeight: '1.6',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px'
          }}
        >
          <div style={{ flex: 1, minWidth: '240px' }}>
            <strong style={{ color: '#aaa' }}>Disclaimer:</strong> {CREATOR_INFO.appName} is an
            unofficial, fan-made companion tool for <em>Once Human</em>. All game names, timers, and
            mechanics belong to their respective owners and are not affiliated with or endorsed by
            Starry Studio or NetEase.
          </div>
        </div>
      </div>
    </div>
  );
}