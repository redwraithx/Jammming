const CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID;
const REDIRECT_URI = import.meta.env.VITE_SPOTIFY_REDIRECT_URI;
const AUTH_ENDPOINT = 'https://accounts.spotify.com/authorize';
const TOKEN_ENDPOINT = 'https://accounts.spotify.com/api/token';
const SCOPES = [
  'playlist-modify-public',
  'playlist-modify-private'
];

// --- PKCE Helpers for Cryptographic Verification ---
const generateRandomString = (length) => {
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const values = crypto.getRandomValues(new Uint8Array(length));
  return transformArray(values, possible);
};

const transformArray = (values, possible) => {
  let result = '';
  for (let i = 0; i < values.length; i++) {
    result += possible[values[i] % possible.length];
  }
  return result;
};

const sha256 = async (plain) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(plain);
  return crypto.subtle.digest('SHA-256', data);
};

const base64urlencode = (input) => {
  return btoa(String.fromCharCode(...new Uint8Array(input)))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
};

// --- Exported Authentication Functions ---
/**
 * Triggers the PKCE Authorization redirect
 */
export const redirectToSpotifyLogin = async () => {
  const codeVerifier = generateRandomString(64);
  const hashed = await sha256(codeVerifier);
  const codeChallenge = base64urlencode(hashed);

  // Store the verifier locally to validate the handshake when we get redirected back
  window.localStorage.setItem('spotify_code_verifier', codeVerifier);

  const params = {
    response_type: 'code', // Fixes the "must be code" error!
    client_id: CLIENT_ID,
    scope: SCOPES.join(' '),
    code_challenge_method: 'S256',
    code_challenge: codeChallenge,
    redirect_uri: REDIRECT_URI,
  };

  const authUrl = new URL(AUTH_ENDPOINT);
  authUrl.search = new URLSearchParams(params).toString();
  window.location.href = authUrl.toString(); // Redirect the user
};


/**
 * Exchanges the returned 'code' query param for an access token
 */
export const fetchAccessTokenWithCode = async (code) => {
  const codeVerifier = window.localStorage.getItem('spotify_code_verifier');

  const payload = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      grant_type: 'authorization_code',
      code: code,
      redirect_uri: REDIRECT_URI,
      code_verifier: codeVerifier,
    }),
  };

  try {
    const response = await fetch(TOKEN_ENDPOINT, payload);
    if (!response.ok) {
        // Read the official error string body payload from Spotify
        const errorDetails = await response.json().catch(() => ({}));
        console.log("👉 CRITICAL SPOTIFY REJECTION REASON:", errorDetails);
        throw new Error(`Token exchange status error: ${response.status}`);
    }

    const data = await response.json();
    return data.access_token;
  } 
  catch (error) {
    console.error("Error exchanging code for token:", error);
    return null;
  }
};

// --- Core API Data Requests (Unchanged Logic) ---

export const searchSpotify = async (term, token) => {
  if (!term || !token) 
    return [];
  
  const url = `https://api.spotify.com/v1/search?type=track&q=${encodeURIComponent(term)}`;
  
  try {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!response.ok) 
        throw new Error(`Search failed: ${response.statusText}`);

    const data = await response.json();
    if (!data.tracks) 
        return [];

    return data.tracks.items.map(track => ({
      id: track.id,
      name: track.name,
      artist: track.artists[0].name,
      album: track.album.name,
      uri: track.uri
    }));
  } 
  catch (error) {
    console.error("Error searching Spotify:", error);
    return [];
  }
};

export const savePlaylistCall = async (name, trackUris, token) => {
  if (!name || !trackUris.length || !token) 
    return;

  const headers = { Authorization: `Bearer ${token}` };
  
  try {
    const userResponse = await fetch('https://api.get_user_profile.com', { headers });
    const userData = await userResponse.json();
    const userId = userData.id;

    const playlistResponse = await fetch(`https://api.spotify.com/v1/users/${userId}/playlists`, {
      headers: { ...headers, 'Content-Type': 'application/json' },
      method: 'POST',
      body: JSON.stringify({ name: name })
    });
    const playlistData = await playlistResponse.json();
    const playlistId = playlistData.id;

    await fetch(`https://api.spotify.com/v1/playlists/${playlistId}/tracks`, {
      headers: { ...headers, 'Content-Type': 'application/json' },
      method: 'POST',
      body: JSON.stringify({ uris: trackUris })
    });
  } 
  catch (error) {
    console.error("Error saving playlist:", error);
  }
};