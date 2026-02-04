import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CartRepository } from './cart.repository';
import { ProductRepository } from '../products/product.repository';
import { CartItem } from 'src/database/entities/cart-item.entity';
import { AddToCartDto } from './dto/cart.dto';

@Injectable()
export class CartService {
  constructor(
    private readonly cartRepo: CartRepository,
    private readonly productRepo: ProductRepository,
  ) { }

  async addItemToCart(userId: string, dto: AddToCartDto) {
    const { productId, quantity } = dto;
    const product = await this.productRepo.findById(productId);
    if (!product) throw new NotFoundException('Product not found');

    let cart = await this.cartRepo.findUserCart(userId);
    if (!cart) {
      cart = await this.cartRepo.create(userId);
      cart.items = [];
    }

    const existingItem = cart.items.find(item => item.product.id === productId);
    const currentQty = existingItem ? existingItem.quantity : 0;
    const targetQty = currentQty + quantity;

    if (targetQty > product.stock) {
      throw new BadRequestException(`Insufficient stock. Only ${product.stock} available.`);
    }

    if (existingItem) {
      existingItem.quantity = targetQty;
    } else {
      const newItem = new CartItem();
      newItem.product = product;
      newItem.quantity = quantity;
      cart.items.push(newItem);
    }

    return this.cartRepo.save(cart);
  }
  async getCart(userId: string) {
    const cart = await this.cartRepo.findUserCart(userId);
    if (!cart) throw new NotFoundException('Your cart is currently empty');
    return cart;
  }

  async clearCart(userId: string) {
    const cart = await this.cartRepo.findUserCart(userId);

    if (cart && cart.items.length > 0) {
      await this.cartRepo.removeItems(cart.items);
      cart.items = [];
    }

    return cart;
  }
}

// the idea of the Service : https://gemini.google.com/share/8b101046233d

/**I completely understand. There is a huge difference between *having* the code and *knowing* how to build it from a blank page. Real learning happens when you struggle with the "Why" and the "How" yourself.

Let's clear the table and look at the **mental model** of a Cart system as if we were designing it on a whiteboard.

---

### Phase 1: The Architectural "Why"

When you start a Cart, you have to decide how the data relates to each other. In a Smart Market, you have three layers:

1. **The User:** The owner.
2. **The Cart:** The session. (Think of this as the **Header**).
3. **The CartItems:** The actual products and their counts. (Think of these as the **Details**).

*The Question to ask yourself:** "If I delete the Cart, should the items stay in the database?"

* **Answer:** No. They are useless without a cart.
* **The Logic:** This means the Cart **owns** the Items. In database terms, this is a **One-to-Many** relationship where the Items are children of the Cart.

---

### Phase 2: The "Add to Cart" Mental Checklist

When a user clicks "Add to Cart," don't think about code yet. Think about these **4 Logic Gates**:

#### Gate 1: The "Where am I putting this?" Gate

You have a `userId`. You need to find their current active basket.

* **The Logic:** Search the `Cart` table for that `userId`.
* **The Decision:** * If you find one, great! That's your "Target Object."
* If you don't find one, you must **instantiate** a new `Cart` and assign the `userId` to it immediately.



#### Gate 2: The "Is it already there?" Gate

Now you have a `Cart` object. Look at its `items` array.

* **The Logic:** You need to compare the `productId` coming from the user with the `productId` of every item already in the basket.
* **The Decision:**
* **Found it:** You have a "Match."
* **Not found:** This is a "New Entry."



#### Gate 3: The "Update vs. Insert" Gate

* **If Match:** Take the existing item and perform simple math: `currentQuantity + newQuantity`.
* **If New Entry:** Create a new `CartItem` object. Link it to the `Product` and set the `quantity`. Then, **push** it into the Cart's items array.

#### Gate 4: The "Persistence" Gate

Tell the database: "I have modified this Cart object. Please make the database look like this object."

* **The Logic:** Because you set up **Cascade**, you only tell the `CartRepository` to save the `Cart`. It will automatically handle the SQL for the `CartItems`.

---

### Phase 3: How to "Think" in the Repository

When you write your Repository, you shouldn't just think "Get Cart." You need to think "Get the Cart **and everything inside it.**"

If you fetch a Cart without its `items`, Gate 2 (The "Is it already there?" check) will fail because the array will be empty. You must always use **Eager Loading** or **Relations** to bring the "Children" (Items) and the "Grandchildren" (Product details) into memory.

---

### Summary Checklist for your Brain:

1. **Identify the Parent:** Find or create the Cart.
2. **Fetch the Children:** Make sure you have the `items` array ready to read.
3. **Search the Array:** Is the product ID already in a child?
4. **Modify the Object:** Change the number or add a new child.
5. **Save the Parent:** Let the cascade do the heavy lifting.

---

### The Challenge for You

Now that we've broken down the logic gates:

1. Try to write the `addItemToCart` method in your Service again.
2. Use `.find()` to search the array.
3. Focus on the **if/else** logic of updating a quantity vs. pushing a new item.
*/
