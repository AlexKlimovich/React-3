import { useAuthContext } from '@/contexts/auth-context';
import './Home.css';

const Home = () => {
  const { user, logout } = useAuthContext() ?? {};

  return (
    <>
      <div>
        <h1 className="btn-center">Welcome to our App dear {user?.fullName}</h1>
      </div>
      <div className="btn-center">
        <button
          onClick={logout}
          className="logout-btn"
          style={{ marginTop: 20 }}
        >
          Logout
        </button>
      </div>
    </>
  );
};

export default Home;
