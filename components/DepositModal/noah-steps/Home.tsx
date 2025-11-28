import { useNavigate } from 'react-router';
import { useEffect } from 'react';

export default function Home() {
  const navigate = useNavigate();
  useEffect(() => {
    navigate('/select-id');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <div>Home</div>;
}
