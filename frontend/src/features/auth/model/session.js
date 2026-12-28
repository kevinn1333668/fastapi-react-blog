import { fetchMe } from "../api/auth.js";
import {
  clearSession,
  getStoredToken,
  sessionRevision,
  setSession,
  subscribeSession,
} from "../../../shared/api/sessionStore.js";

const TTL_MS = 15_000;
let cache;
let pending;

subscribeSession(() => {
  cache = null;
  pending = null;
});

export async function loadCurrentUser() {
  const token = getStoredToken();
  if (!token) return null;

  const revision = sessionRevision();
  if (cache?.revision === revision && Date.now() - cache.at < TTL_MS) {
    return cache.user;
  }
  if (pending?.revision === revision) return pending.promise;

  const promise = fetchMe(token)
    .then((user) => {
      if (revision !== sessionRevision()) return null;
      cache = { revision, user, at: Date.now() };
      return user;
    })
    .catch((error) => {
      if (revision !== sessionRevision()) return null;
      if (error.status !== 401) throw error;
      clearSession();
      return null;
    })
    .finally(() => {
      if (pending?.promise === promise) pending = null;
    });

  pending = { revision, promise };
  return promise;
}

export async function confirmSession(token, revision, signal) {
  const user = await fetchMe(token);
  if (signal.aborted || revision !== sessionRevision()) return null;
  setSession({ access_token: token });
  return user;
}
