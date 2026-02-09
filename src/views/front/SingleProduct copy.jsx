import { useLocation } from "react-router";

function SingleProduct() {
    const location = useLocation();
    const product = location.state?.productData;

    return (
        !product ? <h2> 查無產品</h2> :(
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
                        onClick={() => handleView(product.id)}
                    >查看更多</button>
                </div>
            </div>
        </div>)
    )
}

export default SingleProduct;