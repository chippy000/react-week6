import { useEffect } from "react";
import { useLocation, useParams } from "react-router";
import { useState } from "react";
import axios from "axios";

const {VITE_API_BASE , VITE_API_PATH} = import.meta.env;

function SingleProduct() {
    // const location = useLocation();
    // const product = location.state?.productData;

    const {id} = useParams();
    const [product, setProduct] = useState(null);

    useEffect(()=> {
        const handleView = async (id) => {
            try {
                const response = await axios.get(`${VITE_API_BASE}/api/${VITE_API_PATH}/product/${id}`,);
                setProduct(response.data.product)
            } catch (error){
                console.log(error.response);
            }
        }
        handleView(id);
    },[id]);

    const addCart = async(id, qty = 1) => {
        const data = {
            product_id :id,
            qty,
        }
        try{
            const response = await axios.post(`${VITE_API_BASE}/api/${VITE_API_PATH}/cart/`,{
                data
            })
            console.log(response.data);
        }catch(error){
            console.log(error.response);
        }
    }

    return (
        !product ? (<h2> 查無產品</h2>) :(
        <div className="container mt-3">
            <div className="card" style={{width:'18rem'}}>
                <img src={product.imageUrl} className="card-img-top" alt={product.title} />
                <div className="card-body">
                    <h5 className="card-title">Card title</h5>
                    <p className="card-text">
                        {product.description}
                    </p>
                    <p className="card-text">
                        價格:{product.price}
                    </p>
                    <p className="card-text">
                        <small className="text-body-secondary">{product.unit}</small>
                    </p>
                    <button type="button" className="btn btn-primary"
                        onClick={() => addCart(product.id)}
                    >加入購物車</button>
                </div>
            </div>
        </div>)
    )
}

export default SingleProduct;