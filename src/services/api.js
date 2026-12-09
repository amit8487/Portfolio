import {
  ABOUT_DATA,
  CAPABILITIES_DATA,
  DSA_NOTES_DATA,
  PROFILE_DATA,
  PROJECTS_DATA,
} from '@/data/portfolio';

/**
 * Portfolio API boundary.
 * Today these async functions resolve local static data so the app runs
 * purely client-side. When connecting a Python FastAPI backend later,
 * replace each return body with a fetch against VITE_API_URL:
 *
 *   const base = import.meta.env.VITE_API_URL;
 *   const res = await fetch(`${base}/api/projects`);
 *   if (!res.ok) throw new Error(`HTTP ${res.status}`);
 *   return res.json();
 */

export async function getProfile() {
  // FastAPI swap:
  // const res = await fetch(`${import.meta.env.VITE_API_URL}/api/profile`);
  // if (!res.ok) throw new Error('Failed to fetch profile');
  // return res.json();
  return PROFILE_DATA;
}

export async function getAbout() {
  // FastAPI swap:
  // const res = await fetch(`${import.meta.env.VITE_API_URL}/api/about`);
  // if (!res.ok) throw new Error('Failed to fetch about data');
  // return res.json();
  return ABOUT_DATA;
}

export async function getProjects() {
  // FastAPI swap:
  // const res = await fetch(`${import.meta.env.VITE_API_URL}/api/projects`);
  // if (!res.ok) throw new Error('Failed to fetch projects');
  // return res.json();
  return PROJECTS_DATA;
}

export async function getCapabilities() {
  // FastAPI swap:
  // const res = await fetch(`${import.meta.env.VITE_API_URL}/api/capabilities`);
  // if (!res.ok) throw new Error('Failed to fetch capabilities');
  // return res.json();
  return CAPABILITIES_DATA;
}

export async function getDsaNotes() {
  // FastAPI swap:
  // const res = await fetch(`${import.meta.env.VITE_API_URL}/api/dsa-notes`);
  // if (!res.ok) throw new Error('Failed to fetch DSA notes');
  // return res.json();
  return DSA_NOTES_DATA;
}
