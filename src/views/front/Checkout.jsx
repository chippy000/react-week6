import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import { currency } from "../../utils/filter";
import { useForm } from "react-hook-form";
import { RotatingLines } from "react-loader-spinner";
import * as bootstrap from 'bootstrap';
import SingleProduct from "./SingleProduct";
import SingleProductModal from "../../components/SingleProductModal";
import { emailValidation } from "../../utils/validation";

const { VITE_API_BASE, VITE_API_PATH } = import.meta.env;

function Checkout() {
    const [cart, setCart] = useState([]);
    const [product, setProduct] = useState({});
    const [products, setProducts] = useState([]);
    const [loadingCartId, setLoadingCartId] = useState(null);
    const [loadingProductId, setLoadingProductId] = useState(null);
    const productModalRef = useRef(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        mode: 'onChange',
    })

    const getCart = useCallback(async () => {
        try {
            const response = await axios.get(`${VITE_API_BASE}/api/${VITE_API_PATH}/cart`);
            setCart(response.data.data);
        } catch (error) {
            console.log(error.response);
        }
    }, [])

    useEffect(() => {
        const getProducts = async () => {
            try {
                const response = await axios.get(`${VITE_API_BASE}/api/${VITE_API_PATH}/products`,);
                setProducts(response.data.products);
            } catch (error) {
                console.log(error.response);
            }
        }
        getProducts();
        getCart();

        productModalRef.current = new bootstrap.Modal('#productModal', {
            keyboard: false
        });

        // Modal 關閉時移除焦點
        document
            .querySelector("#productModal")
            .addEventListener("hide.bs.modal", () => {
                if (document.activeElement instanceof HTMLElement) {
                    document.activeElement.blur();
                }
            });

    }, [])

    //加入購物車
    const addCart = async (id, qty = 1) => {
        setLoadingCartId(id);
        const data = {
            product_id: id,
            qty,
        }
        try {
            const response = await axios.post(`${VITE_API_BASE}/api/${VITE_API_PATH}/cart/`, {
                data
            })
            console.log(response.data);
        } catch (error) {
            console.log(error.response);
        } finally {
            setLoadingCartId(null);
        }
        getCart();
    }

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
    const updateCart = async (cartId, productID, qty = 1) => {
        try {
            const data = {
                product_id: productID,
                qty,
            }
            const response = await axios.put(`${VITE_API_BASE}/api/${VITE_API_PATH}/cart/${cartId}`, { data })
        } catch (error) {
            console.log(error.response);
        }
        getCart();
    }

    const onSubmit = async (formData) => {
        try {
            const data = {
                user: formData,
                message: formData.message,
            }
            const response = await axios.post(`${VITE_API_BASE}/api/${VITE_API_PATH}/order`, { data });
            getCart();
        } catch (error) {
            console.log(error.response);
        }
    }

    const handleView = async (id) => {
        setLoadingProductId(id);
        try {
            const response = await axios.get(`${VITE_API_BASE}/api/${VITE_API_PATH}/product/${id}`,);
            setProduct(response.data.product)
        } catch (error) {
            console.log(error.response);
        } finally {
            setLoadingProductId(null)
        }

        productModalRef.current.show();
    }

    const closeModal = () => {
        productModalRef.current.hide();
    }

    return (
        <div className="container">
            {/* 產品列表 */}
            <table className="table align-middle">
                <thead>
                    <tr>
                        <th>圖片</th>
                        <th>商品名稱</th>
                        <th>價格</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {
                        products.map(product => (
                            <tr key={product.id}>
                                <td style={{ width: "200px" }}>
                                    <div
                                        style={{
                                            height: "100px",
                                            backgroundSize: "cover",
                                            backgroundPosition: "center",
                                            backgroundImage: `url(${product.imageUrl})`,
                                        }}
                                    ></div>
                                </td>
                                <td></td>
                                <td>
                                    <del className="h6">原價：{product.origin_price}</del>
                                    <div className="h5">特價：{product.price}</div>
                                </td>
                                <td>
                                    <div className="btn-group btn-group-sm">
                                        <button type="button" className="btn btn-outline-secondary"
                                            onClick={() => handleView(product.id)}
                                            disabled={loadingProductId === product.id}>
                                            {
                                                loadingProductId == product.id ? (
                                                    <RotatingLines
                                                        color="grey"
                                                        width={80}
                                                        height={16}
                                                    />
                                                ) : '查看更多'
                                            }
                                        </button>
                                        <button type="button" className="btn btn-outline-danger"
                                            onClick={() => addCart(product.id)}
                                            disabled={loadingCartId === product.id}
                                        >
                                            {loadingCartId === product.id ? (
                                                <RotatingLines
                                                    color="grey"
                                                    width={80}
                                                    height={16}
                                                />
                                            )
                                                : ("加到購物車")}
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    }
                </tbody>
            </table>
            <h2>購物車列表</h2>
            <div className="text-end mt-4">
                <button type="button" className="btn btn-outline-danger"
                    onClick={() => deleteCartAll()}>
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
                                            onChange={(e) => updateCart(cartItem.id, cartItem.product_id, Number(e.target.value))} />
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
            {/* 表單填寫 */}
            <div className="my-5 row justify-content-center">
                <form className="col-md-6" onSubmit={handleSubmit(onSubmit)}>
                    <div className="mb-3">
                        <label htmlFor="email" className="form-label">Email</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            className="form-control"
                            placeholder="請輸入 Email"
                            defaultValue='test1@gmail.com'
                            {...register('email', emailValidation)}
                        />
                        {
                            errors.email && (
                                <p className="text-danger">{errors.email.message}</p>
                            )
                        }
                    </div>

                    <div className="mb-3">
                        <label htmlFor="name" className="form-label">收件人姓名</label>
                        <input id="name" name="姓名" type="text" className="form-control" placeholder="請輸入姓名"
                            defaultValue='TomBoy'
                            {...register('name', {
                                required: '請輸入 name',
                                minLength: {
                                    value: 2,
                                    message: "姓名最少2個字"
                                },
                            })}
                        />
                        {
                            errors.name && (
                                <p className="text-danger">{errors.name.message}</p>
                            )
                        }
                    </div>

                    <div className="mb-3">
                        <label htmlFor="tel" className="form-label">收件人電話</label>
                        <input id="tel" name="電話" type="tel" className="form-control" placeholder="請輸入電話"
                            defaultValue='0912345678'
                            {...register('tel', {
                                required: '請輸入收件人電話',
                                minLength: { value: 8, message: "電話至少 8 碼" },
                                pattern: {
                                    value: /^\d+$/,
                                    message: "電話僅能輸入數字",
                                },
                            })}
                        />
                        {
                            errors.tel && (
                                <p className="text-danger">{errors.tel.message}</p>
                            )
                        }
                    </div>

                    <div className="mb-3">
                        <label htmlFor="address" className="form-label">收件人地址</label>
                        <input id="address" name="地址" type="text" className="form-control" placeholder="請輸入地址"
                            defaultValue='台北市信義區'
                            {...register('address', {
                                required: '請輸入收件人地址',
                            })}
                        />
                        {
                            errors.address && (
                                <p className="text-danger">{errors.address.message}</p>
                            )
                        }
                    </div>

                    <div className="mb-3">
                        <label htmlFor="message" className="form-label">留言</label>
                        <textarea id="message" className="form-control" cols="30" rows="10"
                            defaultValue='test_message'
                            {...register('message')
                            }
                        ></textarea>
                    </div>
                    <div className="text-end">
                        <button type="submit" className="btn btn-danger">送出訂單</button>
                    </div>
                </form>
            </div>

            <SingleProductModal product={product}
            addCart={addCart}
            closeModal={closeModal} />
        </div>
    )
}

export default Checkout;