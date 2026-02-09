import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import { currency } from "../../utils/filter";

const {VITE_API_BASE , VITE_API_PATH} = import.meta.env;

function Cart(){
    const [cart , setCart] = useState([]);
    const getCart = useCallback(async ()=> {
        try{
            const response = await axios.get(`${VITE_API_BASE}/api/${VITE_API_PATH}/cart`);
            setCart(response.data.data);
        }catch(error){
            console.log(error.response);
        }
    },[]) 
        
    useEffect(() => {
        getCart();
    },[])

    //刪除單一購物車商品
    const deleteCart = async (id) => {
        try {
            const response = await axios.delete(`${VITE_API_BASE}/api/${VITE_API_PATH}/cart/${id}`);
        } catch (error) {
            console.log(error.response);
        }
        getCart();
    };

    // 清空購物車
    const deleteCartAll = async () => {
        try {
            await axios.delete(`${VITE_API_BASE}/api/${VITE_API_PATH}/carts`);
        } catch (error) {
            console.log(error.response.data);
        }
        getCart();
    };
    
    //更新數量
    const updateCart = async (cartId, productID, qty=1 ) => {
        try{
            const data = {
                product_id : productID,
                qty,
            }
            const response = await axios.put(`${VITE_API_BASE}/api/${VITE_API_PATH}/cart/${cartId}`,{data})
        }catch(error){
            console.log(error.response);
        }
        getCart();
    }


    return(
        <div className="container">
            <h2>購物車列表</h2>
            <div className="text-end mt-4">
                <button type="button" className="btn btn-outline-danger"
                onClick={()=>deleteCartAll()}>
                清空購物車
                </button>
            </div>
            <table className="table">
                <thead>
                <tr>
                    <th scope="col"></th>
                    <th scope="col">品名</th>
                    <th scope="col">數量/單位</th>
                    <th scope="col">小計</th>
                </tr>
                </thead>
                <tbody>
                    {
                        cart?.carts?.map(cartItem => (
                            <tr key={cartItem.id}>
                                <td>
                                <button type="button" 
                                className="btn btn-outline-danger btn-sm"
                                onClick={() => deleteCart(cartItem.id)}>
                                    刪除
                                </button>
                                </td>
                                <th scope="row">
                                    {cartItem.product.title}
                                </th>
                                <td>
                                    <div className="input-group input-group-sm mb-3">
                                        <input type="number" className="form-control" 
                                        aria-label="Sizing example input" 
                                        aria-describedby="inputGroup-sizing-sm"
                                        defaultValue={cartItem.qty} 
                                        onChange={(e)=> updateCart(cartItem.id , cartItem.product_id , Number(e.target.value))}/>
                                        <span className="input-group-text" id="inputGroup-sizing-sm">
                                            {cartItem.product.unit}
                                        </span>
                                    </div>
                                </td>
                                <td className="text-end">{currency(cartItem.final_total)}</td>
                            </tr>
                        ))
                    }
                
                </tbody>
                <tfoot>
                <tr>
                    <td className="text-end" colSpan="3">
                    總計
                    </td>
                    <td className="text-end">{currency(cart.final_total)}</td>
                </tr>
                </tfoot>
            </table>
        </div>
    )
}

export default Cart;