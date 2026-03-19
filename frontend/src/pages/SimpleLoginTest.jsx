
import { useNavigate } from 'react-router-dom';

const SimpleLoginTest = () => {
  const navigate = useNavigate();
  
  const handleClick = () => {
    console.log('TEST BUTTON CLICKED - navigate should work!');
    navigate('/login');
  };

  return (
    <div style={{padding: '50px', fontFamily: 'sans-serif', maxWidth: '600px', margin: '0 auto'}}>
      <h1 style={{color: '#1f2937', marginBottom: '30px'}}>Simple Login Test Page</h1>
      <p style={{color: '#6b7280', marginBottom: '20px'}}>
        This tests if navigate() works. Open F12 Console first.
      </p>
      <button 
        onClick={handleClick}
        style={{
          padding: '15px 30px',
          fontSize: '18px',
          background: '#3b82f6',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontWeight: 'bold'
        }}
      >
        TEST LOGIN REDIRECT (Click me!)
      </button>
      <p style={{marginTop: '20px', color: '#6b7280'}}>
        <strong>Expected:</strong> "TEST BUTTON CLICKED" in Console + redirect to /login
      </p>
    </div>
  );
};

export default SimpleLoginTest;

