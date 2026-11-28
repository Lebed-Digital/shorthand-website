import type { NextConfig } from "next";

const securityHeaders = [
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: '/blog/5-behavior-management-apps-for-teachers',
        destination: '/blog/best-behavior-management-apps-for-teachers-2026',
        permanent: true,
      },
      {
        source: '/blog/how-to-write-honest-behavior-comments',
        destination: '/blog/report-card-comments-for-behavior',
        permanent: true,
      },
      {
        source: '/blog/how-to-write-behavior-comments-on-report-card',
        destination: '/blog/report-card-comments-for-behavior',
        permanent: true,
      },
      {
        source: '/blog/behavior-comments-for-report-cards',
        destination: '/blog/report-card-comments-for-behavior',
        permanent: true,
      },
      {
        source: '/blog/report-card-comments-for-students-with-behavior-problems',
        destination: '/blog/report-card-comments-for-behavior',
        permanent: true,
      },
      {
        source: '/blog/classroom-behavior-tracking-apps',
        destination: '/blog/best-behavior-tracking-apps-for-teachers-2026',
        permanent: true,
      },
      {
        source: '/free-tool',
        destination: '/report-card-comment-generator',
        permanent: true,
      },
      {
        source: '/blog/what-teachers-mean-vs-what-parents-hear',
        destination: '/blog/turn-behavior-notes-into-parent-messages',
        permanent: true,
      },
      {
        source: '/features/attendance',
        destination: '/',
        permanent: true,
      },
      {
        source: '/features/remember-what-happened',
        destination: '/features/quick-note',
        permanent: true,
      },
      {
        source: '/ig',
        destination: 'https://app.getshorthandapp.com?demo=true&utm_source=instagram&utm_medium=organic_social&utm_campaign=guided_demo',
        permanent: false,
      },
      {
        source: '/tt',
        destination: 'https://app.getshorthandapp.com?demo=true&utm_source=tiktok&utm_medium=organic_social&utm_campaign=guided_demo',
        permanent: false,
      },
      {
        source: '/yt',
        destination: 'https://app.getshorthandapp.com?demo=true&utm_source=youtube&utm_medium=organic_social&utm_campaign=guided_demo',
        permanent: false,
      },
      {
        source: '/fb',
        destination: 'https://app.getshorthandapp.com?demo=true&utm_source=facebook&utm_medium=organic_social&utm_campaign=guided_demo',
        permanent: false,
      },
      {
        source: '/th',
        destination: 'https://app.getshorthandapp.com?demo=true&utm_source=threads&utm_medium=organic_social&utm_campaign=guided_demo',
        permanent: false,
      },
      {
        source: '/sub',
        destination: 'https://app.getshorthandapp.com?demo=true&utm_source=substack&utm_medium=organic_social&utm_campaign=guided_demo',
        permanent: false,
      },
      {
        source: '/x',
        destination: 'https://app.getshorthandapp.com?demo=true&utm_source=twitter&utm_medium=organic_social&utm_campaign=guided_demo',
        permanent: false,
      },
      {
        source: '/li',
        destination: 'https://app.getshorthandapp.com?demo=true&utm_source=linkedin&utm_medium=organic_social&utm_campaign=guided_demo',
        permanent: false,
      },
      {
        source: '/how-it-works',
        destination: '/#walkthrough',
        permanent: false,
      },
      {
        source: '/letters',
        destination: '/blog/teacher-introduction-letter-to-parents?utm_source=social&utm_medium=organic_social&utm_campaign=teacher_intro_letter',
        permanent: false,
      },
      // Singular spelling, in case someone drops the s when typing it in.
      {
        source: '/letter',
        destination: '/blog/teacher-introduction-letter-to-parents?utm_source=social&utm_medium=organic_social&utm_campaign=teacher_intro_letter',
        permanent: false,
      },
      // Heads up: these social shortlinks reserve top-level words. A redirect
      // beats a real page of the same name silently, so if you ever add
      // app/welcome/page.tsx (or /letters, /install, etc.), the page will look
      // fine locally and then 307 away in production. Rename or remove the
      // redirect here first. All of these are permanent: false precisely so
      // they stay cheap to repoint or retire.
      {
        source: '/welcome',
        destination: '/blog/welcome-letter-to-parents-from-teacher?utm_source=social&utm_medium=organic_social&utm_campaign=welcome_letter',
        permanent: false,
      },
      {
        source: '/dojo',
        destination: '/blog/best-classdojo-alternatives-2026?utm_source=social&utm_medium=organic_social&utm_campaign=classdojo_alternatives',
        permanent: false,
      },
      {
        source: '/comm',
        destination: '/blog/best-apps-for-teacher-parent-communication-2026?utm_source=social&utm_medium=organic_social&utm_campaign=parent_communication_apps',
        permanent: false,
      },
      // Single m, in case someone hears "slash com" and types it that way.
      {
        source: '/com',
        destination: '/blog/best-apps-for-teacher-parent-communication-2026?utm_source=social&utm_medium=organic_social&utm_campaign=parent_communication_apps',
        permanent: false,
      },
      // Report card season, added 2026-10-08 ahead of the social campaign and
      // not yet printed in any video or caption. /comments is the paid library
      // (its page opens on the free sample), /reportcards is the guide that
      // links every free comment list. Singular spellings for the same reason
      // as /letter.
      {
        source: '/comments',
        destination: '/report-card-comment-library?utm_source=social&utm_medium=organic_social&utm_campaign=report_card_library',
        permanent: false,
      },
      {
        source: '/comment',
        destination: '/report-card-comment-library?utm_source=social&utm_medium=organic_social&utm_campaign=report_card_library',
        permanent: false,
      },
      {
        source: '/reportcards',
        destination: '/blog/report-card-comments-guide?utm_source=social&utm_medium=organic_social&utm_campaign=report_card_comments',
        permanent: false,
      },
      {
        source: '/reportcard',
        destination: '/blog/report-card-comments-guide?utm_source=social&utm_medium=organic_social&utm_campaign=report_card_comments',
        permanent: false,
      },
      // Conference season, added 2026-10-13 for the ChatGPT Voice practice
      // Short and not yet printed in any video or caption. Plural spelling for
      // the same reason as /letter.
      {
        source: '/conference',
        destination: '/blog/parent-teacher-conference-form?utm_source=social&utm_medium=organic_social&utm_campaign=conference_form',
        permanent: false,
      },
      {
        source: '/conferences',
        destination: '/blog/parent-teacher-conference-form?utm_source=social&utm_medium=organic_social&utm_campaign=conference_form',
        permanent: false,
      },
      // Seating chart prompt, added 2026-10-14 for the "Comment CHART" video
      // and meant to be typed from a caption. Next passes the incoming query
      // through, so a link that already carries its own utm_source keeps it
      // (second rule), and a bare typed /chart gets the house defaults (first).
      {
        source: '/chart',
        missing: [{ type: 'query', key: 'utm_source' }],
        destination: '/free-seating-chart-prompt?utm_source=social&utm_medium=organic_social&utm_campaign=seating_chart_prompt',
        permanent: false,
      },
      {
        source: '/chart',
        destination: '/free-seating-chart-prompt',
        permanent: false,
      },
      // Week at a glance prompt, added 2026-10-15 for the "Comment GLANCE"
      // video. Same two-rule pattern as /chart above.
      {
        source: '/glance',
        missing: [{ type: 'query', key: 'utm_source' }],
        destination: '/week-at-a-glance?utm_source=social&utm_medium=organic_social&utm_campaign=week_at_a_glance',
        permanent: false,
      },
      {
        source: '/glance',
        destination: '/week-at-a-glance',
        permanent: false,
      },
      // ChatGPT teacher freebies guide, added 2026-10-16 for the "Comment
      // FREEBIES" video. Same two-rule pattern as /chart above.
      {
        source: '/freebies',
        missing: [{ type: 'query', key: 'utm_source' }],
        destination: '/chatgpt-teacher-freebies?utm_source=social&utm_medium=organic_social&utm_campaign=chatgpt_freebies',
        permanent: false,
      },
      {
        source: '/freebies',
        destination: '/chatgpt-teacher-freebies',
        permanent: false,
      },
      // Behavior report card comments, added 2026-10-25 for the "Describe the
      // Behavior, Not the Kid" video, which says the address out loud and
      // shows it on screen. Same two-rule pattern as /chart above.
      {
        source: '/behavior',
        missing: [{ type: 'query', key: 'utm_source' }],
        destination: '/blog/report-card-comments-for-behavior?utm_source=social&utm_medium=organic_social&utm_campaign=report_card_behavior',
        permanent: false,
      },
      {
        source: '/behavior',
        destination: '/blog/report-card-comments-for-behavior',
        permanent: false,
      },
      // Guessable addresses that used to 404 (website audit 2026-11-15).
      // permanent: false so a real /features page can replace these later:
      // delete the redirect in the same PR that adds the page. (/pricing became
      // a real page in the audit Phase 2 PR.)
      { source: '/features', destination: '/#features', permanent: false },
      { source: '/login', destination: 'https://app.getshorthandapp.com', permanent: false },
      { source: '/signup', destination: 'https://app.getshorthandapp.com/?signup=1', permanent: false },
    ];
  },
  async headers() {
    return [
      { source: '/(.*)', headers: securityHeaders },
      {
        source: '/auth/confirmed',
        headers: [
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'Cache-Control', value: 'no-store, max-age=0' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
    ];
  },
};

export default nextConfig;
