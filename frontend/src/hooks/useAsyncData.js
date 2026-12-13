import { useCallback, useEffect, useRef, useState } from 'react';

export default function useAsyncData(loadData, initialData, fallbackMessage) {
  const [data, setData] = useState(initialData);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [errorStatus, setErrorStatus] = useState(null);
  const activeRequest = useRef(null);

  const reload = useCallback(async () => {
    activeRequest.current?.abort();
    const request = new AbortController();
    activeRequest.current = request;
    setStatus('loading');
    setError('');
    setErrorStatus(null);

    try {
      const result = await loadData(request.signal);
      if (request.signal.aborted) return;
      setData(result);
      setStatus('success');
    } catch (requestError) {
      if (request.signal.aborted) return;
      setError(requestError.message || fallbackMessage);
      setErrorStatus(requestError.response?.status ?? null);
      setStatus('error');
    }
  }, [loadData, fallbackMessage]);

  useEffect(() => {
    reload();
    return () => activeRequest.current?.abort();
  }, [reload]);

  return { data, status, isLoading: status === 'loading', error, errorStatus, reload };
}
