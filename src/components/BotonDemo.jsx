import { useNavigate } from 'react-router-dom';

function BotonDemo() {
    const navigate = useNavigate();

    function handleLoginDemo() {
        localStorage.setItem('authToken', 'invitado_demo_porra');

        navigate('/dashboard/user');
    }

    return (
        <button
            type="button"
            className="btn-demo"
            onClick={handleLoginDemo}
        >
            Explorar demo
        </button>
    );
}

export default BotonDemo;