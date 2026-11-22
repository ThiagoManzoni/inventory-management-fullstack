const {Router} = require("express")
const productController = require("../controllers/productController")

const router = Router()

router.post("/" , productController.createProduct);

router.get("/" , productController.getAllProducts);

router.get("/:id" , productController.getFiltredProductsById)

router.patch("/:id" , productController.updateProduct);

router.delete("/:id" , productController.deleteProduct);
module.exports = router;
