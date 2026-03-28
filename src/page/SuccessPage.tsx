import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { CheckCircle, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../api/InstanceAxios';

const SuccessPage = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { clearCart } = useCart();
    const paymentId = searchParams.get('payment_id');
    const status = searchParams.get('status');
    const yaConfirmado = useRef(false); // evita doble llamada por StrictMode

    useEffect(() => {
        if (status === 'approved' && paymentId && !yaConfirmado.current) {
            yaConfirmado.current = true;

            // Limpiar el carrito en el frontend
            clearCart();

            // Confeti 🎉
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 }
            });

            // Registrar el pago en el backend (endpoint público, no requiere auth)
            api.post('pagos/confirmar-pago/', { payment_id: paymentId })
                .then((res: { data: unknown }) => {
                    console.log('✅ Pago registrado en el backend:', res.data);
                })
                .catch((err: { response?: { data: unknown }; message: string }) => {
                    console.error('⚠️ No se pudo registrar el pago:', err?.response?.data || err.message);
                });

        }
    }, [status, paymentId, clearCart]);

    return (
        <div className="min-h-screen bg-[#fdfbf7] flex items-center justify-center px-4">
            <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl text-center border border-stone-100">
                <div className="flex justify-center mb-6">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-10 h-10 text-green-600" />
                    </div>
                </div>

                <h1 className="text-3xl font-serif text-stone-800 mb-2">¡Pago Exitoso!</h1>
                <p className="text-stone-500 mb-6">
                    Gracias por tu compra. Tu pedido <span className="font-mono font-bold text-stone-700">#{paymentId}</span> ha sido confirmado.
                </p>

                <div className="bg-stone-50 p-4 rounded-xl mb-8 border border-stone-100 italic text-stone-600">
                    "Que la armonía de nuestros aromas llene tu hogar de paz."
                </div>

                <div className="space-y-3">
                    <button
                        onClick={() => navigate('/catalogo')}
                        className="w-full bg-stone-800 text-white py-3 rounded-xl hover:bg-stone-700 transition-all flex items-center justify-center gap-2"
                    >
                        Seguir Comprando <ArrowRight size={18} />
                    </button>
                    <button
                        onClick={() => navigate('/perfil')}
                        className="w-full bg-white text-stone-600 py-3 rounded-xl border border-stone-200 hover:bg-stone-50 transition-all"
                    >
                        Ver mis Pedidos
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SuccessPage;