import { useEffect, useState } from 'react';
import { getResources } from '../services/resourceService.js';

// Loads resources from MongoDB again whenever the filters change.
// Gives back the list, a loading flag (for skeletons) and an error message.
export default function useResources(params) {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const key = JSON.stringify(params);
  useEffect(() => {
    let current = true; // ignore old answers if the filters changed again
    setLoading(true);
    getResources(params)
      .then((data) => { if (current) { setList(data); setError(''); } })
      .catch((e) => current && setError(e.message))
      .finally(() => current && setLoading(false));
    return () => { current = false; };
  }, [key]); // eslint-disable-line
  return { list, loading, error };
}
