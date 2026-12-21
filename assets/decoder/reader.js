var BFBHLocalDecoder = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // entry.js
  var entry_exports = {};
  __export(entry_exports, {
    read: () => read
  });

  // node_modules/ts-custom-error/dist/custom-error.mjs
  function fixProto(target, prototype) {
    var setPrototypeOf = Object.setPrototypeOf;
    setPrototypeOf ? setPrototypeOf(target, prototype) : target.__proto__ = prototype;
  }
  function fixStack(target, fn) {
    if (fn === void 0) {
      fn = target.constructor;
    }
    var captureStackTrace = Error.captureStackTrace;
    captureStackTrace && captureStackTrace(target, fn);
  }
  var __extends = /* @__PURE__ */ function() {
    var _extendStatics = function extendStatics(d, b) {
      _extendStatics = Object.setPrototypeOf || {
        __proto__: []
      } instanceof Array && function(d2, b2) {
        d2.__proto__ = b2;
      } || function(d2, b2) {
        for (var p in b2) {
          if (Object.prototype.hasOwnProperty.call(b2, p)) d2[p] = b2[p];
        }
      };
      return _extendStatics(d, b);
    };
    return function(d, b) {
      if (typeof b !== "function" && b !== null) throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
      _extendStatics(d, b);
      function __() {
        this.constructor = d;
      }
      d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
  }();
  var CustomError = function(_super) {
    __extends(CustomError2, _super);
    function CustomError2(message, options) {
      var _newTarget = this.constructor;
      var _this = _super.call(this, message, options) || this;
      Object.defineProperty(_this, "name", {
        value: _newTarget.name,
        enumerable: false,
        configurable: true
      });
      fixProto(_this, _newTarget.prototype);
      fixStack(_this);
      return _this;
    }
    return CustomError2;
  }(Error);

  // node_modules/@zxing/library/es2015/core/Exception.js
  var Exception = class extends CustomError {
    /**
     * Allows Exception to be constructed directly
     * with some message and prototype definition.
     */
    constructor(message = void 0) {
      super(message);
      this.message = message;
    }
    getKind() {
      const ex = this.constructor;
      return ex.kind;
    }
  };
  Exception.kind = "Exception";

  // node_modules/@zxing/library/es2015/core/IllegalArgumentException.js
  var IllegalArgumentException = class extends Exception {
  };
  IllegalArgumentException.kind = "IllegalArgumentException";

  // node_modules/@zxing/library/es2015/core/BinaryBitmap.js
  var BinaryBitmap = class _BinaryBitmap {
    constructor(binarizer) {
      this.binarizer = binarizer;
      if (binarizer === null) {
        throw new IllegalArgumentException("Binarizer must be non-null.");
      }
    }
    /**
     * @return The width of the bitmap.
     */
    getWidth() {
      return this.binarizer.getWidth();
    }
    /**
     * @return The height of the bitmap.
     */
    getHeight() {
      return this.binarizer.getHeight();
    }
    /**
     * Converts one row of luminance data to 1 bit data. May actually do the conversion, or return
     * cached data. Callers should assume this method is expensive and call it as seldom as possible.
     * This method is intended for decoding 1D barcodes and may choose to apply sharpening.
     *
     * @param y The row to fetch, which must be in [0, bitmap height)
     * @param row An optional preallocated array. If null or too small, it will be ignored.
     *            If used, the Binarizer will call BitArray.clear(). Always use the returned object.
     * @return The array of bits for this row (true means black).
     * @throws NotFoundException if row can't be binarized
     */
    getBlackRow(y, row) {
      return this.binarizer.getBlackRow(y, row);
    }
    /**
     * Converts a 2D array of luminance data to 1 bit. As above, assume this method is expensive
     * and do not call it repeatedly. This method is intended for decoding 2D barcodes and may or
     * may not apply sharpening. Therefore, a row from this matrix may not be identical to one
     * fetched using getBlackRow(), so don't mix and match between them.
     *
     * @return The 2D array of bits for the image (true means black).
     * @throws NotFoundException if image can't be binarized to make a matrix
     */
    getBlackMatrix() {
      if (this.matrix === null || this.matrix === void 0) {
        this.matrix = this.binarizer.getBlackMatrix();
      }
      return this.matrix;
    }
    /**
     * @return Whether this bitmap can be cropped.
     */
    isCropSupported() {
      return this.binarizer.getLuminanceSource().isCropSupported();
    }
    /**
     * Returns a new object with cropped image data. Implementations may keep a reference to the
     * original data rather than a copy. Only callable if isCropSupported() is true.
     *
     * @param left The left coordinate, which must be in [0,getWidth())
     * @param top The top coordinate, which must be in [0,getHeight())
     * @param width The width of the rectangle to crop.
     * @param height The height of the rectangle to crop.
     * @return A cropped version of this object.
     */
    crop(left, top, width, height) {
      const newSource = this.binarizer.getLuminanceSource().crop(left, top, width, height);
      return new _BinaryBitmap(this.binarizer.createBinarizer(newSource));
    }
    /**
     * @return Whether this bitmap supports counter-clockwise rotation.
     */
    isRotateSupported() {
      return this.binarizer.getLuminanceSource().isRotateSupported();
    }
    /**
     * Returns a new object with rotated image data by 90 degrees counterclockwise.
     * Only callable if {@link #isRotateSupported()} is true.
     *
     * @return A rotated version of this object.
     */
    rotateCounterClockwise() {
      const newSource = this.binarizer.getLuminanceSource().rotateCounterClockwise();
      return new _BinaryBitmap(this.binarizer.createBinarizer(newSource));
    }
    /**
     * Returns a new object with rotated image data by 45 degrees counterclockwise.
     * Only callable if {@link #isRotateSupported()} is true.
     *
     * @return A rotated version of this object.
     */
    rotateCounterClockwise45() {
      const newSource = this.binarizer.getLuminanceSource().rotateCounterClockwise45();
      return new _BinaryBitmap(this.binarizer.createBinarizer(newSource));
    }
    /*@Override*/
    toString() {
      try {
        return this.getBlackMatrix().toString();
      } catch (e) {
        return "";
      }
    }
  };

  // node_modules/@zxing/library/es2015/core/Binarizer.js
  var Binarizer = class {
    constructor(source) {
      this.source = source;
    }
    getLuminanceSource() {
      return this.source;
    }
    getWidth() {
      return this.source.getWidth();
    }
    getHeight() {
      return this.source.getHeight();
    }
  };
  var Binarizer_default = Binarizer;

  // node_modules/@zxing/library/es2015/core/util/System.js
  var System = class {
    // public static void arraycopy(Object src, int srcPos, Object dest, int destPos, int length)
    /**
     * Makes a copy of a array.
     */
    static arraycopy(src, srcPos, dest, destPos, length) {
      while (length--) {
        dest[destPos++] = src[srcPos++];
      }
    }
    /**
     * Returns the current time in milliseconds.
     */
    static currentTimeMillis() {
      return Date.now();
    }
  };

  // node_modules/@zxing/library/es2015/core/IndexOutOfBoundsException.js
  var IndexOutOfBoundsException = class extends Exception {
  };
  IndexOutOfBoundsException.kind = "IndexOutOfBoundsException";

  // node_modules/@zxing/library/es2015/core/ArrayIndexOutOfBoundsException.js
  var ArrayIndexOutOfBoundsException = class extends IndexOutOfBoundsException {
    constructor(index = void 0, message = void 0) {
      super(message);
      this.index = index;
      this.message = message;
    }
  };
  ArrayIndexOutOfBoundsException.kind = "ArrayIndexOutOfBoundsException";

  // node_modules/@zxing/library/es2015/core/util/Arrays.js
  var Arrays = class _Arrays {
    /**
     * Assigns the specified int value to each element of the specified array
     * of ints.
     *
     * @param a the array to be filled
     * @param val the value to be stored in all elements of the array
     */
    static fill(a, val) {
      for (let i = 0, len = a.length; i < len; i++)
        a[i] = val;
    }
    /**
     * Assigns the specified int value to each element of the specified
     * range of the specified array of ints.  The range to be filled
     * extends from index {@code fromIndex}, inclusive, to index
     * {@code toIndex}, exclusive.  (If {@code fromIndex==toIndex}, the
     * range to be filled is empty.)
     *
     * @param a the array to be filled
     * @param fromIndex the index of the first element (inclusive) to be
     *        filled with the specified value
     * @param toIndex the index of the last element (exclusive) to be
     *        filled with the specified value
     * @param val the value to be stored in all elements of the array
     * @throws IllegalArgumentException if {@code fromIndex > toIndex}
     * @throws ArrayIndexOutOfBoundsException if {@code fromIndex < 0} or
     *         {@code toIndex > a.length}
     */
    static fillWithin(a, fromIndex, toIndex, val) {
      _Arrays.rangeCheck(a.length, fromIndex, toIndex);
      for (let i = fromIndex; i < toIndex; i++)
        a[i] = val;
    }
    /**
     * Checks that {@code fromIndex} and {@code toIndex} are in
     * the range and throws an exception if they aren't.
     */
    static rangeCheck(arrayLength, fromIndex, toIndex) {
      if (fromIndex > toIndex) {
        throw new IllegalArgumentException("fromIndex(" + fromIndex + ") > toIndex(" + toIndex + ")");
      }
      if (fromIndex < 0) {
        throw new ArrayIndexOutOfBoundsException(fromIndex);
      }
      if (toIndex > arrayLength) {
        throw new ArrayIndexOutOfBoundsException(toIndex);
      }
    }
    static asList(...args) {
      return args;
    }
    static create(rows, cols, value) {
      let arr = Array.from({ length: rows });
      return arr.map((x) => Array.from({ length: cols }).fill(value));
    }
    static createInt32Array(rows, cols, value) {
      let arr = Array.from({ length: rows });
      return arr.map((x) => Int32Array.from({ length: cols }).fill(value));
    }
    static equals(first, second) {
      if (!first) {
        return false;
      }
      if (!second) {
        return false;
      }
      if (!first.length) {
        return false;
      }
      if (!second.length) {
        return false;
      }
      if (first.length !== second.length) {
        return false;
      }
      for (let i = 0, length = first.length; i < length; i++) {
        if (first[i] !== second[i]) {
          return false;
        }
      }
      return true;
    }
    static hashCode(a) {
      if (a === null) {
        return 0;
      }
      let result = 1;
      for (const element of a) {
        result = 31 * result + element;
      }
      return result;
    }
    static fillUint8Array(a, value) {
      for (let i = 0; i !== a.length; i++) {
        a[i] = value;
      }
    }
    static copyOf(original, newLength) {
      return original.slice(0, newLength);
    }
    static copyOfUint8Array(original, newLength) {
      if (original.length <= newLength) {
        const newArray = new Uint8Array(newLength);
        newArray.set(original);
        return newArray;
      }
      return original.slice(0, newLength);
    }
    static copyOfRange(original, from, to) {
      const newLength = to - from;
      const copy = new Int32Array(newLength);
      System.arraycopy(original, from, copy, 0, newLength);
      return copy;
    }
    /*
    * Returns the index of of the element in a sorted array or (-n-1) where n is the insertion point
    * for the new element.
    * Parameters:
    *     ar - A sorted array
    *     el - An element to search for
    *     comparator - A comparator function. The function takes two arguments: (a, b) and returns:
    *        a negative number  if a is less than b;
    *        0 if a is equal to b;
    *        a positive number of a is greater than b.
    * The array may contain duplicate elements. If there are more than one equal elements in the array,
    * the returned value can be the index of any one of the equal elements.
    *
    * http://jsfiddle.net/aryzhov/pkfst550/
    */
    static binarySearch(ar, el, comparator) {
      if (void 0 === comparator) {
        comparator = _Arrays.numberComparator;
      }
      let m = 0;
      let n = ar.length - 1;
      while (m <= n) {
        const k = n + m >> 1;
        const cmp = comparator(el, ar[k]);
        if (cmp > 0) {
          m = k + 1;
        } else if (cmp < 0) {
          n = k - 1;
        } else {
          return k;
        }
      }
      return -m - 1;
    }
    static numberComparator(a, b) {
      return a - b;
    }
  };

  // node_modules/@zxing/library/es2015/core/util/Integer.js
  var Integer = class {
    static numberOfTrailingZeros(i) {
      let y;
      if (i === 0)
        return 32;
      let n = 31;
      y = i << 16;
      if (y !== 0) {
        n -= 16;
        i = y;
      }
      y = i << 8;
      if (y !== 0) {
        n -= 8;
        i = y;
      }
      y = i << 4;
      if (y !== 0) {
        n -= 4;
        i = y;
      }
      y = i << 2;
      if (y !== 0) {
        n -= 2;
        i = y;
      }
      return n - (i << 1 >>> 31);
    }
    static numberOfLeadingZeros(i) {
      if (i === 0) {
        return 32;
      }
      let n = 1;
      if (i >>> 16 === 0) {
        n += 16;
        i <<= 16;
      }
      if (i >>> 24 === 0) {
        n += 8;
        i <<= 8;
      }
      if (i >>> 28 === 0) {
        n += 4;
        i <<= 4;
      }
      if (i >>> 30 === 0) {
        n += 2;
        i <<= 2;
      }
      n -= i >>> 31;
      return n;
    }
    static toHexString(i) {
      return i.toString(16);
    }
    static toBinaryString(intNumber) {
      return String(parseInt(String(intNumber), 2));
    }
    // Returns the number of one-bits in the two's complement binary representation of the specified int value. This function is sometimes referred to as the population count.
    // Returns:
    // the number of one-bits in the two's complement binary representation of the specified int value.
    static bitCount(i) {
      i = i - (i >>> 1 & 1431655765);
      i = (i & 858993459) + (i >>> 2 & 858993459);
      i = i + (i >>> 4) & 252645135;
      i = i + (i >>> 8);
      i = i + (i >>> 16);
      return i & 63;
    }
    static truncDivision(dividend, divisor) {
      return Math.trunc(dividend / divisor);
    }
    /**
     * Converts A string to an integer.
     * @param s A string to convert into a number.
     * @param radix A value between 2 and 36 that specifies the base of the number in numString. If this argument is not supplied, strings with a prefix of '0x' are considered hexadecimal. All other strings are considered decimal.
     */
    static parseInt(num, radix = void 0) {
      return parseInt(num, radix);
    }
  };
  Integer.MIN_VALUE_32_BITS = -2147483648;
  Integer.MAX_VALUE = Number.MAX_SAFE_INTEGER;

  // node_modules/@zxing/library/es2015/core/common/BitArray.js
  var BitArray = class _BitArray {
    // public constructor() {
    //   this.size = 0
    //   this.bits = new Int32Array(1)
    // }
    // public constructor(size?: number /*int*/) {
    //   if (undefined === size) {
    //     this.size = 0
    //   } else {
    //     this.size = size
    //   }
    //   this.bits = this.makeArray(size)
    // }
    // For testing only
    constructor(size, bits) {
      if (void 0 === size) {
        this.size = 0;
        this.bits = new Int32Array(1);
      } else {
        this.size = size;
        if (void 0 === bits || null === bits) {
          this.bits = _BitArray.makeArray(size);
        } else {
          this.bits = bits;
        }
      }
    }
    getSize() {
      return this.size;
    }
    getSizeInBytes() {
      return Math.floor((this.size + 7) / 8);
    }
    ensureCapacity(size) {
      if (size > this.bits.length * 32) {
        const newBits = _BitArray.makeArray(size);
        System.arraycopy(this.bits, 0, newBits, 0, this.bits.length);
        this.bits = newBits;
      }
    }
    /**
     * @param i bit to get
     * @return true iff bit i is set
     */
    get(i) {
      return (this.bits[Math.floor(i / 32)] & 1 << (i & 31)) !== 0;
    }
    /**
     * Sets bit i.
     *
     * @param i bit to set
     */
    set(i) {
      this.bits[Math.floor(i / 32)] |= 1 << (i & 31);
    }
    /**
     * Flips bit i.
     *
     * @param i bit to set
     */
    flip(i) {
      this.bits[Math.floor(i / 32)] ^= 1 << (i & 31);
    }
    /**
     * @param from first bit to check
     * @return index of first bit that is set, starting from the given index, or size if none are set
     *  at or beyond this given index
     * @see #getNextUnset(int)
     */
    getNextSet(from) {
      const size = this.size;
      if (from >= size) {
        return size;
      }
      const bits = this.bits;
      let bitsOffset = Math.floor(from / 32);
      let currentBits = bits[bitsOffset];
      currentBits &= ~((1 << (from & 31)) - 1);
      const length = bits.length;
      while (currentBits === 0) {
        if (++bitsOffset === length) {
          return size;
        }
        currentBits = bits[bitsOffset];
      }
      const result = bitsOffset * 32 + Integer.numberOfTrailingZeros(currentBits);
      return result > size ? size : result;
    }
    /**
     * @param from index to start looking for unset bit
     * @return index of next unset bit, or {@code size} if none are unset until the end
     * @see #getNextSet(int)
     */
    getNextUnset(from) {
      const size = this.size;
      if (from >= size) {
        return size;
      }
      const bits = this.bits;
      let bitsOffset = Math.floor(from / 32);
      let currentBits = ~bits[bitsOffset];
      currentBits &= ~((1 << (from & 31)) - 1);
      const length = bits.length;
      while (currentBits === 0) {
        if (++bitsOffset === length) {
          return size;
        }
        currentBits = ~bits[bitsOffset];
      }
      const result = bitsOffset * 32 + Integer.numberOfTrailingZeros(currentBits);
      return result > size ? size : result;
    }
    /**
     * Sets a block of 32 bits, starting at bit i.
     *
     * @param i first bit to set
     * @param newBits the new value of the next 32 bits. Note again that the least-significant bit
     * corresponds to bit i, the next-least-significant to i+1, and so on.
     */
    setBulk(i, newBits) {
      this.bits[Math.floor(i / 32)] = newBits;
    }
    /**
     * Sets a range of bits.
     *
     * @param start start of range, inclusive.
     * @param end end of range, exclusive
     */
    setRange(start, end) {
      if (end < start || start < 0 || end > this.size) {
        throw new IllegalArgumentException();
      }
      if (end === start) {
        return;
      }
      end--;
      const firstInt = Math.floor(start / 32);
      const lastInt = Math.floor(end / 32);
      const bits = this.bits;
      for (let i = firstInt; i <= lastInt; i++) {
        const firstBit = i > firstInt ? 0 : start & 31;
        const lastBit = i < lastInt ? 31 : end & 31;
        const mask = (2 << lastBit) - (1 << firstBit);
        bits[i] |= mask;
      }
    }
    /**
     * Clears all bits (sets to false).
     */
    clear() {
      const max = this.bits.length;
      const bits = this.bits;
      for (let i = 0; i < max; i++) {
        bits[i] = 0;
      }
    }
    /**
     * Efficient method to check if a range of bits is set, or not set.
     *
     * @param start start of range, inclusive.
     * @param end end of range, exclusive
     * @param value if true, checks that bits in range are set, otherwise checks that they are not set
     * @return true iff all bits are set or not set in range, according to value argument
     * @throws IllegalArgumentException if end is less than start or the range is not contained in the array
     */
    isRange(start, end, value) {
      if (end < start || start < 0 || end > this.size) {
        throw new IllegalArgumentException();
      }
      if (end === start) {
        return true;
      }
      end--;
      const firstInt = Math.floor(start / 32);
      const lastInt = Math.floor(end / 32);
      const bits = this.bits;
      for (let i = firstInt; i <= lastInt; i++) {
        const firstBit = i > firstInt ? 0 : start & 31;
        const lastBit = i < lastInt ? 31 : end & 31;
        const mask = (2 << lastBit) - (1 << firstBit) & 4294967295;
        if ((bits[i] & mask) !== (value ? mask : 0)) {
          return false;
        }
      }
      return true;
    }
    appendBit(bit) {
      this.ensureCapacity(this.size + 1);
      if (bit) {
        this.bits[Math.floor(this.size / 32)] |= 1 << (this.size & 31);
      }
      this.size++;
    }
    /**
     * Appends the least-significant bits, from value, in order from most-significant to
     * least-significant. For example, appending 6 bits from 0x000001E will append the bits
     * 0, 1, 1, 1, 1, 0 in that order.
     *
     * @param value {@code int} containing bits to append
     * @param numBits bits from value to append
     */
    appendBits(value, numBits) {
      if (numBits < 0 || numBits > 32) {
        throw new IllegalArgumentException("Num bits must be between 0 and 32");
      }
      this.ensureCapacity(this.size + numBits);
      for (let numBitsLeft = numBits; numBitsLeft > 0; numBitsLeft--) {
        this.appendBit((value >> numBitsLeft - 1 & 1) === 1);
      }
    }
    appendBitArray(other) {
      const otherSize = other.size;
      this.ensureCapacity(this.size + otherSize);
      for (let i = 0; i < otherSize; i++) {
        this.appendBit(other.get(i));
      }
    }
    xor(other) {
      if (this.size !== other.size) {
        throw new IllegalArgumentException("Sizes don't match");
      }
      const bits = this.bits;
      for (let i = 0, length = bits.length; i < length; i++) {
        bits[i] ^= other.bits[i];
      }
    }
    /**
     *
     * @param bitOffset first bit to start writing
     * @param array array to write into. Bytes are written most-significant byte first. This is the opposite
     *  of the internal representation, which is exposed by {@link #getBitArray()}
     * @param offset position in array to start writing
     * @param numBytes how many bytes to write
     */
    toBytes(bitOffset, array, offset, numBytes) {
      for (let i = 0; i < numBytes; i++) {
        let theByte = 0;
        for (let j = 0; j < 8; j++) {
          if (this.get(bitOffset)) {
            theByte |= 1 << 7 - j;
          }
          bitOffset++;
        }
        array[offset + i] = /*(byte)*/
        theByte;
      }
    }
    /**
     * @return underlying array of ints. The first element holds the first 32 bits, and the least
     *         significant bit is bit 0.
     */
    getBitArray() {
      return this.bits;
    }
    /**
     * Reverses all bits in the array.
     */
    reverse() {
      const newBits = new Int32Array(this.bits.length);
      const len = Math.floor((this.size - 1) / 32);
      const oldBitsLen = len + 1;
      const bits = this.bits;
      for (let i = 0; i < oldBitsLen; i++) {
        let x = bits[i];
        x = x >> 1 & 1431655765 | (x & 1431655765) << 1;
        x = x >> 2 & 858993459 | (x & 858993459) << 2;
        x = x >> 4 & 252645135 | (x & 252645135) << 4;
        x = x >> 8 & 16711935 | (x & 16711935) << 8;
        x = x >> 16 & 65535 | (x & 65535) << 16;
        newBits[len - i] = /*(int)*/
        x;
      }
      if (this.size !== oldBitsLen * 32) {
        const leftOffset = oldBitsLen * 32 - this.size;
        let currentInt = newBits[0] >>> leftOffset;
        for (let i = 1; i < oldBitsLen; i++) {
          const nextInt = newBits[i];
          currentInt |= nextInt << 32 - leftOffset;
          newBits[i - 1] = currentInt;
          currentInt = nextInt >>> leftOffset;
        }
        newBits[oldBitsLen - 1] = currentInt;
      }
      this.bits = newBits;
    }
    static makeArray(size) {
      return new Int32Array(Math.floor((size + 31) / 32));
    }
    /*@Override*/
    equals(o) {
      if (!(o instanceof _BitArray)) {
        return false;
      }
      const other = o;
      return this.size === other.size && Arrays.equals(this.bits, other.bits);
    }
    /*@Override*/
    hashCode() {
      return 31 * this.size + Arrays.hashCode(this.bits);
    }
    /*@Override*/
    toString() {
      let result = "";
      for (let i = 0, size = this.size; i < size; i++) {
        if ((i & 7) === 0) {
          result += " ";
        }
        result += this.get(i) ? "X" : ".";
      }
      return result;
    }
    /*@Override*/
    clone() {
      return new _BitArray(this.size, this.bits.slice());
    }
    /**
     * converts to boolean array.
     */
    toArray() {
      let result = [];
      for (let i = 0, size = this.size; i < size; i++) {
        result.push(this.get(i));
      }
      return result;
    }
  };

  // node_modules/@zxing/library/es2015/core/DecodeHintType.js
  var DecodeHintType;
  (function(DecodeHintType2) {
    DecodeHintType2[DecodeHintType2["OTHER"] = 0] = "OTHER";
    DecodeHintType2[DecodeHintType2["PURE_BARCODE"] = 1] = "PURE_BARCODE";
    DecodeHintType2[DecodeHintType2["POSSIBLE_FORMATS"] = 2] = "POSSIBLE_FORMATS";
    DecodeHintType2[DecodeHintType2["TRY_HARDER"] = 3] = "TRY_HARDER";
    DecodeHintType2[DecodeHintType2["CHARACTER_SET"] = 4] = "CHARACTER_SET";
    DecodeHintType2[DecodeHintType2["ALLOWED_LENGTHS"] = 5] = "ALLOWED_LENGTHS";
    DecodeHintType2[DecodeHintType2["ASSUME_CODE_39_CHECK_DIGIT"] = 6] = "ASSUME_CODE_39_CHECK_DIGIT";
    DecodeHintType2[DecodeHintType2["ENABLE_CODE_39_EXTENDED_MODE"] = 7] = "ENABLE_CODE_39_EXTENDED_MODE";
    DecodeHintType2[DecodeHintType2["ASSUME_GS1"] = 8] = "ASSUME_GS1";
    DecodeHintType2[DecodeHintType2["RETURN_CODABAR_START_END"] = 9] = "RETURN_CODABAR_START_END";
    DecodeHintType2[DecodeHintType2["NEED_RESULT_POINT_CALLBACK"] = 10] = "NEED_RESULT_POINT_CALLBACK";
    DecodeHintType2[DecodeHintType2["ALLOWED_EAN_EXTENSIONS"] = 11] = "ALLOWED_EAN_EXTENSIONS";
  })(DecodeHintType || (DecodeHintType = {}));
  var DecodeHintType_default = DecodeHintType;

  // node_modules/@zxing/library/es2015/core/FormatException.js
  var FormatException = class _FormatException extends Exception {
    static getFormatInstance() {
      return new _FormatException();
    }
  };
  FormatException.kind = "FormatException";

  // node_modules/@zxing/library/es2015/core/common/CharacterSetECI.js
  var CharacterSetValueIdentifiers;
  (function(CharacterSetValueIdentifiers2) {
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["Cp437"] = 0] = "Cp437";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["ISO8859_1"] = 1] = "ISO8859_1";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["ISO8859_2"] = 2] = "ISO8859_2";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["ISO8859_3"] = 3] = "ISO8859_3";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["ISO8859_4"] = 4] = "ISO8859_4";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["ISO8859_5"] = 5] = "ISO8859_5";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["ISO8859_6"] = 6] = "ISO8859_6";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["ISO8859_7"] = 7] = "ISO8859_7";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["ISO8859_8"] = 8] = "ISO8859_8";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["ISO8859_9"] = 9] = "ISO8859_9";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["ISO8859_10"] = 10] = "ISO8859_10";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["ISO8859_11"] = 11] = "ISO8859_11";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["ISO8859_13"] = 12] = "ISO8859_13";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["ISO8859_14"] = 13] = "ISO8859_14";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["ISO8859_15"] = 14] = "ISO8859_15";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["ISO8859_16"] = 15] = "ISO8859_16";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["SJIS"] = 16] = "SJIS";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["Cp1250"] = 17] = "Cp1250";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["Cp1251"] = 18] = "Cp1251";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["Cp1252"] = 19] = "Cp1252";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["Cp1256"] = 20] = "Cp1256";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["UnicodeBigUnmarked"] = 21] = "UnicodeBigUnmarked";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["UTF8"] = 22] = "UTF8";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["ASCII"] = 23] = "ASCII";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["Big5"] = 24] = "Big5";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["GB18030"] = 25] = "GB18030";
    CharacterSetValueIdentifiers2[CharacterSetValueIdentifiers2["EUC_KR"] = 26] = "EUC_KR";
  })(CharacterSetValueIdentifiers || (CharacterSetValueIdentifiers = {}));
  var CharacterSetECI = class _CharacterSetECI {
    constructor(valueIdentifier, valuesParam, name, ...otherEncodingNames) {
      this.valueIdentifier = valueIdentifier;
      this.name = name;
      if (typeof valuesParam === "number") {
        this.values = Int32Array.from([valuesParam]);
      } else {
        this.values = valuesParam;
      }
      this.otherEncodingNames = otherEncodingNames;
      _CharacterSetECI.VALUE_IDENTIFIER_TO_ECI.set(valueIdentifier, this);
      _CharacterSetECI.NAME_TO_ECI.set(name, this);
      const values = this.values;
      for (let i = 0, length = values.length; i !== length; i++) {
        const v = values[i];
        _CharacterSetECI.VALUES_TO_ECI.set(v, this);
      }
      for (const otherName of otherEncodingNames) {
        _CharacterSetECI.NAME_TO_ECI.set(otherName, this);
      }
    }
    // CharacterSetECI(value: number /*int*/) {
    //   this(new Int32Array {value})
    // }
    // CharacterSetECI(value: number /*int*/, String... otherEncodingNames) {
    //   this.values = new Int32Array {value}
    //   this.otherEncodingNames = otherEncodingNames
    // }
    // CharacterSetECI(values: Int32Array, String... otherEncodingNames) {
    //   this.values = values
    //   this.otherEncodingNames = otherEncodingNames
    // }
    getValueIdentifier() {
      return this.valueIdentifier;
    }
    getName() {
      return this.name;
    }
    getValue() {
      return this.values[0];
    }
    /**
     * @param value character set ECI value
     * @return {@code CharacterSetECI} representing ECI of given value, or null if it is legal but
     *   unsupported
     * @throws FormatException if ECI value is invalid
     */
    static getCharacterSetECIByValue(value) {
      if (value < 0 || value >= 900) {
        throw new FormatException("incorect value");
      }
      const characterSet = _CharacterSetECI.VALUES_TO_ECI.get(value);
      if (void 0 === characterSet) {
        throw new FormatException("incorect value");
      }
      return characterSet;
    }
    /**
     * @param name character set ECI encoding name
     * @return CharacterSetECI representing ECI for character encoding, or null if it is legal
     *   but unsupported
     */
    static getCharacterSetECIByName(name) {
      const characterSet = _CharacterSetECI.NAME_TO_ECI.get(name);
      if (void 0 === characterSet) {
        throw new FormatException("incorect value");
      }
      return characterSet;
    }
    equals(o) {
      if (!(o instanceof _CharacterSetECI)) {
        return false;
      }
      const other = o;
      return this.getName() === other.getName();
    }
  };
  CharacterSetECI.VALUE_IDENTIFIER_TO_ECI = /* @__PURE__ */ new Map();
  CharacterSetECI.VALUES_TO_ECI = /* @__PURE__ */ new Map();
  CharacterSetECI.NAME_TO_ECI = /* @__PURE__ */ new Map();
  CharacterSetECI.Cp437 = new CharacterSetECI(CharacterSetValueIdentifiers.Cp437, Int32Array.from([0, 2]), "Cp437");
  CharacterSetECI.ISO8859_1 = new CharacterSetECI(CharacterSetValueIdentifiers.ISO8859_1, Int32Array.from([1, 3]), "ISO-8859-1", "ISO88591", "ISO8859_1");
  CharacterSetECI.ISO8859_2 = new CharacterSetECI(CharacterSetValueIdentifiers.ISO8859_2, 4, "ISO-8859-2", "ISO88592", "ISO8859_2");
  CharacterSetECI.ISO8859_3 = new CharacterSetECI(CharacterSetValueIdentifiers.ISO8859_3, 5, "ISO-8859-3", "ISO88593", "ISO8859_3");
  CharacterSetECI.ISO8859_4 = new CharacterSetECI(CharacterSetValueIdentifiers.ISO8859_4, 6, "ISO-8859-4", "ISO88594", "ISO8859_4");
  CharacterSetECI.ISO8859_5 = new CharacterSetECI(CharacterSetValueIdentifiers.ISO8859_5, 7, "ISO-8859-5", "ISO88595", "ISO8859_5");
  CharacterSetECI.ISO8859_6 = new CharacterSetECI(CharacterSetValueIdentifiers.ISO8859_6, 8, "ISO-8859-6", "ISO88596", "ISO8859_6");
  CharacterSetECI.ISO8859_7 = new CharacterSetECI(CharacterSetValueIdentifiers.ISO8859_7, 9, "ISO-8859-7", "ISO88597", "ISO8859_7");
  CharacterSetECI.ISO8859_8 = new CharacterSetECI(CharacterSetValueIdentifiers.ISO8859_8, 10, "ISO-8859-8", "ISO88598", "ISO8859_8");
  CharacterSetECI.ISO8859_9 = new CharacterSetECI(CharacterSetValueIdentifiers.ISO8859_9, 11, "ISO-8859-9", "ISO88599", "ISO8859_9");
  CharacterSetECI.ISO8859_10 = new CharacterSetECI(CharacterSetValueIdentifiers.ISO8859_10, 12, "ISO-8859-10", "ISO885910", "ISO8859_10");
  CharacterSetECI.ISO8859_11 = new CharacterSetECI(CharacterSetValueIdentifiers.ISO8859_11, 13, "ISO-8859-11", "ISO885911", "ISO8859_11");
  CharacterSetECI.ISO8859_13 = new CharacterSetECI(CharacterSetValueIdentifiers.ISO8859_13, 15, "ISO-8859-13", "ISO885913", "ISO8859_13");
  CharacterSetECI.ISO8859_14 = new CharacterSetECI(CharacterSetValueIdentifiers.ISO8859_14, 16, "ISO-8859-14", "ISO885914", "ISO8859_14");
  CharacterSetECI.ISO8859_15 = new CharacterSetECI(CharacterSetValueIdentifiers.ISO8859_15, 17, "ISO-8859-15", "ISO885915", "ISO8859_15");
  CharacterSetECI.ISO8859_16 = new CharacterSetECI(CharacterSetValueIdentifiers.ISO8859_16, 18, "ISO-8859-16", "ISO885916", "ISO8859_16");
  CharacterSetECI.SJIS = new CharacterSetECI(CharacterSetValueIdentifiers.SJIS, 20, "SJIS", "Shift_JIS");
  CharacterSetECI.Cp1250 = new CharacterSetECI(CharacterSetValueIdentifiers.Cp1250, 21, "Cp1250", "windows-1250");
  CharacterSetECI.Cp1251 = new CharacterSetECI(CharacterSetValueIdentifiers.Cp1251, 22, "Cp1251", "windows-1251");
  CharacterSetECI.Cp1252 = new CharacterSetECI(CharacterSetValueIdentifiers.Cp1252, 23, "Cp1252", "windows-1252");
  CharacterSetECI.Cp1256 = new CharacterSetECI(CharacterSetValueIdentifiers.Cp1256, 24, "Cp1256", "windows-1256");
  CharacterSetECI.UnicodeBigUnmarked = new CharacterSetECI(CharacterSetValueIdentifiers.UnicodeBigUnmarked, 25, "UnicodeBigUnmarked", "UTF-16BE", "UnicodeBig");
  CharacterSetECI.UTF8 = new CharacterSetECI(CharacterSetValueIdentifiers.UTF8, 26, "UTF8", "UTF-8");
  CharacterSetECI.ASCII = new CharacterSetECI(CharacterSetValueIdentifiers.ASCII, Int32Array.from([27, 170]), "ASCII", "US-ASCII");
  CharacterSetECI.Big5 = new CharacterSetECI(CharacterSetValueIdentifiers.Big5, 28, "Big5");
  CharacterSetECI.GB18030 = new CharacterSetECI(CharacterSetValueIdentifiers.GB18030, 29, "GB18030", "GB2312", "EUC_CN", "GBK");
  CharacterSetECI.EUC_KR = new CharacterSetECI(CharacterSetValueIdentifiers.EUC_KR, 30, "EUC_KR", "EUC-KR");

  // node_modules/@zxing/library/es2015/core/UnsupportedOperationException.js
  var UnsupportedOperationException = class extends Exception {
  };
  UnsupportedOperationException.kind = "UnsupportedOperationException";

  // node_modules/@zxing/library/es2015/core/util/StringEncoding.js
  var StringEncoding = class _StringEncoding {
    /**
     * Decodes some Uint8Array to a string format.
     */
    static decode(bytes, encoding) {
      const encodingName = this.encodingName(encoding);
      if (this.customDecoder) {
        return this.customDecoder(bytes, encodingName);
      }
      if (typeof TextDecoder === "undefined" || this.shouldDecodeOnFallback(encodingName)) {
        return this.decodeFallback(bytes, encodingName);
      }
      return new TextDecoder(encodingName).decode(bytes);
    }
    /**
     * Checks if the decoding method should use the fallback for decoding
     * once Node TextDecoder doesn't support all encoding formats.
     *
     * @param encodingName
     */
    static shouldDecodeOnFallback(encodingName) {
      return !_StringEncoding.isBrowser() && encodingName === "ISO-8859-1";
    }
    /**
     * Encodes some string into a Uint8Array.
     */
    static encode(s, encoding) {
      const encodingName = this.encodingName(encoding);
      if (this.customEncoder) {
        return this.customEncoder(s, encodingName);
      }
      if (typeof TextEncoder === "undefined") {
        return this.encodeFallback(s);
      }
      return new TextEncoder().encode(s);
    }
    static isBrowser() {
      return typeof window !== "undefined" && {}.toString.call(window) === "[object Window]";
    }
    /**
     * Returns the string value from some encoding character set.
     */
    static encodingName(encoding) {
      return typeof encoding === "string" ? encoding : encoding.getName();
    }
    /**
     * Returns character set from some encoding character set.
     */
    static encodingCharacterSet(encoding) {
      if (encoding instanceof CharacterSetECI) {
        return encoding;
      }
      return CharacterSetECI.getCharacterSetECIByName(encoding);
    }
    /**
     * Runs a fallback for the native decoding funcion.
     */
    static decodeFallback(bytes, encoding) {
      const characterSet = this.encodingCharacterSet(encoding);
      if (_StringEncoding.isDecodeFallbackSupported(characterSet)) {
        let s = "";
        for (let i = 0, length = bytes.length; i < length; i++) {
          let h = bytes[i].toString(16);
          if (h.length < 2) {
            h = "0" + h;
          }
          s += "%" + h;
        }
        return decodeURIComponent(s);
      }
      if (characterSet.equals(CharacterSetECI.UnicodeBigUnmarked)) {
        return String.fromCharCode.apply(null, new Uint16Array(bytes.buffer));
      }
      throw new UnsupportedOperationException(`Encoding ${this.encodingName(encoding)} not supported by fallback.`);
    }
    static isDecodeFallbackSupported(characterSet) {
      return characterSet.equals(CharacterSetECI.UTF8) || characterSet.equals(CharacterSetECI.ISO8859_1) || characterSet.equals(CharacterSetECI.ASCII);
    }
    /**
     * Runs a fallback for the native encoding funcion.
     *
     * @see https://stackoverflow.com/a/17192845/4367683
     */
    static encodeFallback(s) {
      const encodedURIstring = btoa(unescape(encodeURIComponent(s)));
      const charList = encodedURIstring.split("");
      const uintArray = [];
      for (let i = 0; i < charList.length; i++) {
        uintArray.push(charList[i].charCodeAt(0));
      }
      return new Uint8Array(uintArray);
    }
  };

  // node_modules/@zxing/library/es2015/core/common/StringUtils.js
  var StringUtils = class _StringUtils {
    // SHIFT_JIS.equalsIgnoreCase(PLATFORM_DEFAULT_ENCODING) ||
    // EUC_JP.equalsIgnoreCase(PLATFORM_DEFAULT_ENCODING);
    static castAsNonUtf8Char(code, encoding = null) {
      const e = encoding ? encoding.getName() : this.ISO88591;
      return StringEncoding.decode(new Uint8Array([code]), e);
    }
    /**
     * @param bytes bytes encoding a string, whose encoding should be guessed
     * @param hints decode hints if applicable
     * @return name of guessed encoding; at the moment will only guess one of:
     *  {@link #SHIFT_JIS}, {@link #UTF8}, {@link #ISO88591}, or the platform
     *  default encoding if none of these can possibly be correct
     */
    static guessEncoding(bytes, hints) {
      if (hints !== null && hints !== void 0 && void 0 !== hints.get(DecodeHintType_default.CHARACTER_SET)) {
        return hints.get(DecodeHintType_default.CHARACTER_SET).toString();
      }
      const length = bytes.length;
      let canBeISO88591 = true;
      let canBeShiftJIS = true;
      let canBeUTF8 = true;
      let utf8BytesLeft = 0;
      let utf2BytesChars = 0;
      let utf3BytesChars = 0;
      let utf4BytesChars = 0;
      let sjisBytesLeft = 0;
      let sjisKatakanaChars = 0;
      let sjisCurKatakanaWordLength = 0;
      let sjisCurDoubleBytesWordLength = 0;
      let sjisMaxKatakanaWordLength = 0;
      let sjisMaxDoubleBytesWordLength = 0;
      let isoHighOther = 0;
      const utf8bom = bytes.length > 3 && bytes[0] === /*(byte) */
      239 && bytes[1] === /*(byte) */
      187 && bytes[2] === /*(byte) */
      191;
      for (let i = 0; i < length && (canBeISO88591 || canBeShiftJIS || canBeUTF8); i++) {
        const value = bytes[i] & 255;
        if (canBeUTF8) {
          if (utf8BytesLeft > 0) {
            if ((value & 128) === 0) {
              canBeUTF8 = false;
            } else {
              utf8BytesLeft--;
            }
          } else if ((value & 128) !== 0) {
            if ((value & 64) === 0) {
              canBeUTF8 = false;
            } else {
              utf8BytesLeft++;
              if ((value & 32) === 0) {
                utf2BytesChars++;
              } else {
                utf8BytesLeft++;
                if ((value & 16) === 0) {
                  utf3BytesChars++;
                } else {
                  utf8BytesLeft++;
                  if ((value & 8) === 0) {
                    utf4BytesChars++;
                  } else {
                    canBeUTF8 = false;
                  }
                }
              }
            }
          }
        }
        if (canBeISO88591) {
          if (value > 127 && value < 160) {
            canBeISO88591 = false;
          } else if (value > 159) {
            if (value < 192 || value === 215 || value === 247) {
              isoHighOther++;
            }
          }
        }
        if (canBeShiftJIS) {
          if (sjisBytesLeft > 0) {
            if (value < 64 || value === 127 || value > 252) {
              canBeShiftJIS = false;
            } else {
              sjisBytesLeft--;
            }
          } else if (value === 128 || value === 160 || value > 239) {
            canBeShiftJIS = false;
          } else if (value > 160 && value < 224) {
            sjisKatakanaChars++;
            sjisCurDoubleBytesWordLength = 0;
            sjisCurKatakanaWordLength++;
            if (sjisCurKatakanaWordLength > sjisMaxKatakanaWordLength) {
              sjisMaxKatakanaWordLength = sjisCurKatakanaWordLength;
            }
          } else if (value > 127) {
            sjisBytesLeft++;
            sjisCurKatakanaWordLength = 0;
            sjisCurDoubleBytesWordLength++;
            if (sjisCurDoubleBytesWordLength > sjisMaxDoubleBytesWordLength) {
              sjisMaxDoubleBytesWordLength = sjisCurDoubleBytesWordLength;
            }
          } else {
            sjisCurKatakanaWordLength = 0;
            sjisCurDoubleBytesWordLength = 0;
          }
        }
      }
      if (canBeUTF8 && utf8BytesLeft > 0) {
        canBeUTF8 = false;
      }
      if (canBeShiftJIS && sjisBytesLeft > 0) {
        canBeShiftJIS = false;
      }
      if (canBeUTF8 && (utf8bom || utf2BytesChars + utf3BytesChars + utf4BytesChars > 0)) {
        return _StringUtils.UTF8;
      }
      if (canBeShiftJIS && (_StringUtils.ASSUME_SHIFT_JIS || sjisMaxKatakanaWordLength >= 3 || sjisMaxDoubleBytesWordLength >= 3)) {
        return _StringUtils.SHIFT_JIS;
      }
      if (canBeISO88591 && canBeShiftJIS) {
        return sjisMaxKatakanaWordLength === 2 && sjisKatakanaChars === 2 || isoHighOther * 10 >= length ? _StringUtils.SHIFT_JIS : _StringUtils.ISO88591;
      }
      if (canBeISO88591) {
        return _StringUtils.ISO88591;
      }
      if (canBeShiftJIS) {
        return _StringUtils.SHIFT_JIS;
      }
      if (canBeUTF8) {
        return _StringUtils.UTF8;
      }
      return _StringUtils.PLATFORM_DEFAULT_ENCODING;
    }
    /**
     *
     * @see https://stackoverflow.com/a/13439711/4367683
     *
     * @param append The new string to append.
     * @param args Argumets values to be formated.
     */
    static format(append, ...args) {
      let i = -1;
      function callback(exp, p0, p1, p2, p3, p4) {
        if (exp === "%%")
          return "%";
        if (args[++i] === void 0)
          return void 0;
        exp = p2 ? parseInt(p2.substr(1)) : void 0;
        let base = p3 ? parseInt(p3.substr(1)) : void 0;
        let val;
        switch (p4) {
          case "s":
            val = args[i];
            break;
          case "c":
            val = args[i][0];
            break;
          case "f":
            val = parseFloat(args[i]).toFixed(exp);
            break;
          case "p":
            val = parseFloat(args[i]).toPrecision(exp);
            break;
          case "e":
            val = parseFloat(args[i]).toExponential(exp);
            break;
          case "x":
            val = parseInt(args[i]).toString(base ? base : 16);
            break;
          case "d":
            val = parseFloat(parseInt(args[i], base ? base : 10).toPrecision(exp)).toFixed(0);
            break;
        }
        val = typeof val === "object" ? JSON.stringify(val) : (+val).toString(base);
        let size = parseInt(p1);
        let ch = p1 && p1[0] + "" === "0" ? "0" : " ";
        while (val.length < size)
          val = p0 !== void 0 ? val + ch : ch + val;
        return val;
      }
      let regex = /%(-)?(0?[0-9]+)?([.][0-9]+)?([#][0-9]+)?([scfpexd%])/g;
      return append.replace(regex, callback);
    }
    /**
     *
     */
    static getBytes(str, encoding) {
      return StringEncoding.encode(str, encoding);
    }
    /**
     * Returns the charcode at the specified index or at index zero.
     */
    static getCharCode(str, index = 0) {
      return str.charCodeAt(index);
    }
    /**
     * Returns char for given charcode
     */
    static getCharAt(charCode) {
      return String.fromCharCode(charCode);
    }
  };
  StringUtils.SHIFT_JIS = CharacterSetECI.SJIS.getName();
  StringUtils.GB2312 = "GB2312";
  StringUtils.ISO88591 = CharacterSetECI.ISO8859_1.getName();
  StringUtils.EUC_JP = "EUC_JP";
  StringUtils.UTF8 = CharacterSetECI.UTF8.getName();
  StringUtils.PLATFORM_DEFAULT_ENCODING = StringUtils.UTF8;
  StringUtils.ASSUME_SHIFT_JIS = false;

  // node_modules/@zxing/library/es2015/core/util/StringBuilder.js
  var StringBuilder = class {
    constructor(value = "") {
      this.value = value;
    }
    enableDecoding(encoding) {
      this.encoding = encoding;
      return this;
    }
    append(s) {
      if (typeof s === "string") {
        this.value += s.toString();
      } else if (this.encoding) {
        this.value += StringUtils.castAsNonUtf8Char(s, this.encoding);
      } else {
        this.value += String.fromCharCode(s);
      }
      return this;
    }
    appendChars(str, offset, len) {
      for (let i = offset; offset < offset + len; i++) {
        this.append(str[i]);
      }
      return this;
    }
    length() {
      return this.value.length;
    }
    charAt(n) {
      return this.value.charAt(n);
    }
    deleteCharAt(n) {
      this.value = this.value.substr(0, n) + this.value.substring(n + 1);
    }
    setCharAt(n, c) {
      this.value = this.value.substr(0, n) + c + this.value.substr(n + 1);
    }
    substring(start, end) {
      return this.value.substring(start, end);
    }
    /**
     * @note helper method for RSS Expanded
     */
    setLengthToZero() {
      this.value = "";
    }
    toString() {
      return this.value;
    }
    insert(n, c) {
      this.value = this.value.substring(0, n) + c + this.value.substring(n);
    }
  };

  // node_modules/@zxing/library/es2015/core/common/BitMatrix.js
  var BitMatrix = class _BitMatrix {
    /**
     * Creates an empty square {@link BitMatrix}.
     *
     * @param dimension height and width
     */
    // public constructor(dimension: number /*int*/) {
    //   this(dimension, dimension)
    // }
    /**
     * Creates an empty {@link BitMatrix}.
     *
     * @param width bit matrix width
     * @param height bit matrix height
     */
    // public constructor(width: number /*int*/, height: number /*int*/) {
    //   if (width < 1 || height < 1) {
    //     throw new IllegalArgumentException("Both dimensions must be greater than 0")
    //   }
    //   this.width = width
    //   this.height = height
    //   this.rowSize = (width + 31) / 32
    //   bits = new int[rowSize * height];
    // }
    constructor(width, height, rowSize, bits) {
      this.width = width;
      this.height = height;
      this.rowSize = rowSize;
      this.bits = bits;
      if (void 0 === height || null === height) {
        height = width;
      }
      this.height = height;
      if (width < 1 || height < 1) {
        throw new IllegalArgumentException("Both dimensions must be greater than 0");
      }
      if (void 0 === rowSize || null === rowSize) {
        rowSize = Math.floor((width + 31) / 32);
      }
      this.rowSize = rowSize;
      if (void 0 === bits || null === bits) {
        this.bits = new Int32Array(this.rowSize * this.height);
      }
    }
    /**
     * Interprets a 2D array of booleans as a {@link BitMatrix}, where "true" means an "on" bit.
     *
     * @function parse
     * @param image bits of the image, as a row-major 2D array. Elements are arrays representing rows
     * @return {@link BitMatrix} representation of image
     */
    static parseFromBooleanArray(image) {
      const height = image.length;
      const width = image[0].length;
      const bits = new _BitMatrix(width, height);
      for (let i = 0; i < height; i++) {
        const imageI = image[i];
        for (let j = 0; j < width; j++) {
          if (imageI[j]) {
            bits.set(j, i);
          }
        }
      }
      return bits;
    }
    /**
     *
     * @function parse
     * @param stringRepresentation
     * @param setString
     * @param unsetString
     */
    static parseFromString(stringRepresentation, setString, unsetString) {
      if (stringRepresentation === null) {
        throw new IllegalArgumentException("stringRepresentation cannot be null");
      }
      const bits = new Array(stringRepresentation.length);
      let bitsPos = 0;
      let rowStartPos = 0;
      let rowLength = -1;
      let nRows = 0;
      let pos = 0;
      while (pos < stringRepresentation.length) {
        if (stringRepresentation.charAt(pos) === "\n" || stringRepresentation.charAt(pos) === "\r") {
          if (bitsPos > rowStartPos) {
            if (rowLength === -1) {
              rowLength = bitsPos - rowStartPos;
            } else if (bitsPos - rowStartPos !== rowLength) {
              throw new IllegalArgumentException("row lengths do not match");
            }
            rowStartPos = bitsPos;
            nRows++;
          }
          pos++;
        } else if (stringRepresentation.substring(pos, pos + setString.length) === setString) {
          pos += setString.length;
          bits[bitsPos] = true;
          bitsPos++;
        } else if (stringRepresentation.substring(pos, pos + unsetString.length) === unsetString) {
          pos += unsetString.length;
          bits[bitsPos] = false;
          bitsPos++;
        } else {
          throw new IllegalArgumentException("illegal character encountered: " + stringRepresentation.substring(pos));
        }
      }
      if (bitsPos > rowStartPos) {
        if (rowLength === -1) {
          rowLength = bitsPos - rowStartPos;
        } else if (bitsPos - rowStartPos !== rowLength) {
          throw new IllegalArgumentException("row lengths do not match");
        }
        nRows++;
      }
      const matrix = new _BitMatrix(rowLength, nRows);
      for (let i = 0; i < bitsPos; i++) {
        if (bits[i]) {
          matrix.set(Math.floor(i % rowLength), Math.floor(i / rowLength));
        }
      }
      return matrix;
    }
    /**
     * <p>Gets the requested bit, where true means black.</p>
     *
     * @param x The horizontal component (i.e. which column)
     * @param y The vertical component (i.e. which row)
     * @return value of given bit in matrix
     */
    get(x, y) {
      const offset = y * this.rowSize + Math.floor(x / 32);
      return (this.bits[offset] >>> (x & 31) & 1) !== 0;
    }
    /**
     * <p>Sets the given bit to true.</p>
     *
     * @param x The horizontal component (i.e. which column)
     * @param y The vertical component (i.e. which row)
     */
    set(x, y) {
      const offset = y * this.rowSize + Math.floor(x / 32);
      this.bits[offset] |= 1 << (x & 31) & 4294967295;
    }
    unset(x, y) {
      const offset = y * this.rowSize + Math.floor(x / 32);
      this.bits[offset] &= ~(1 << (x & 31) & 4294967295);
    }
    /**
     * <p>Flips the given bit.</p>
     *
     * @param x The horizontal component (i.e. which column)
     * @param y The vertical component (i.e. which row)
     */
    flip(x, y) {
      const offset = y * this.rowSize + Math.floor(x / 32);
      this.bits[offset] ^= 1 << (x & 31) & 4294967295;
    }
    /**
     * Exclusive-or (XOR): Flip the bit in this {@code BitMatrix} if the corresponding
     * mask bit is set.
     *
     * @param mask XOR mask
     */
    xor(mask) {
      if (this.width !== mask.getWidth() || this.height !== mask.getHeight() || this.rowSize !== mask.getRowSize()) {
        throw new IllegalArgumentException("input matrix dimensions do not match");
      }
      const rowArray = new BitArray(Math.floor(this.width / 32) + 1);
      const rowSize = this.rowSize;
      const bits = this.bits;
      for (let y = 0, height = this.height; y < height; y++) {
        const offset = y * rowSize;
        const row = mask.getRow(y, rowArray).getBitArray();
        for (let x = 0; x < rowSize; x++) {
          bits[offset + x] ^= row[x];
        }
      }
    }
    /**
     * Clears all bits (sets to false).
     */
    clear() {
      const bits = this.bits;
      const max = bits.length;
      for (let i = 0; i < max; i++) {
        bits[i] = 0;
      }
    }
    /**
     * <p>Sets a square region of the bit matrix to true.</p>
     *
     * @param left The horizontal position to begin at (inclusive)
     * @param top The vertical position to begin at (inclusive)
     * @param width The width of the region
     * @param height The height of the region
     */
    setRegion(left, top, width, height) {
      if (top < 0 || left < 0) {
        throw new IllegalArgumentException("Left and top must be nonnegative");
      }
      if (height < 1 || width < 1) {
        throw new IllegalArgumentException("Height and width must be at least 1");
      }
      const right = left + width;
      const bottom = top + height;
      if (bottom > this.height || right > this.width) {
        throw new IllegalArgumentException("The region must fit inside the matrix");
      }
      const rowSize = this.rowSize;
      const bits = this.bits;
      for (let y = top; y < bottom; y++) {
        const offset = y * rowSize;
        for (let x = left; x < right; x++) {
          bits[offset + Math.floor(x / 32)] |= 1 << (x & 31) & 4294967295;
        }
      }
    }
    /**
     * A fast method to retrieve one row of data from the matrix as a BitArray.
     *
     * @param y The row to retrieve
     * @param row An optional caller-allocated BitArray, will be allocated if null or too small
     * @return The resulting BitArray - this reference should always be used even when passing
     *         your own row
     */
    getRow(y, row) {
      if (row === null || row === void 0 || row.getSize() < this.width) {
        row = new BitArray(this.width);
      } else {
        row.clear();
      }
      const rowSize = this.rowSize;
      const bits = this.bits;
      const offset = y * rowSize;
      for (let x = 0; x < rowSize; x++) {
        row.setBulk(x * 32, bits[offset + x]);
      }
      return row;
    }
    /**
     * @param y row to set
     * @param row {@link BitArray} to copy from
     */
    setRow(y, row) {
      System.arraycopy(row.getBitArray(), 0, this.bits, y * this.rowSize, this.rowSize);
    }
    /**
     * Modifies this {@code BitMatrix} to represent the same but rotated 180 degrees
     */
    rotate180() {
      const width = this.getWidth();
      const height = this.getHeight();
      let topRow = new BitArray(width);
      let bottomRow = new BitArray(width);
      for (let i = 0, length = Math.floor((height + 1) / 2); i < length; i++) {
        topRow = this.getRow(i, topRow);
        bottomRow = this.getRow(height - 1 - i, bottomRow);
        topRow.reverse();
        bottomRow.reverse();
        this.setRow(i, bottomRow);
        this.setRow(height - 1 - i, topRow);
      }
    }
    /**
     * This is useful in detecting the enclosing rectangle of a 'pure' barcode.
     *
     * @return {@code left,top,width,height} enclosing rectangle of all 1 bits, or null if it is all white
     */
    getEnclosingRectangle() {
      const width = this.width;
      const height = this.height;
      const rowSize = this.rowSize;
      const bits = this.bits;
      let left = width;
      let top = height;
      let right = -1;
      let bottom = -1;
      for (let y = 0; y < height; y++) {
        for (let x32 = 0; x32 < rowSize; x32++) {
          const theBits = bits[y * rowSize + x32];
          if (theBits !== 0) {
            if (y < top) {
              top = y;
            }
            if (y > bottom) {
              bottom = y;
            }
            if (x32 * 32 < left) {
              let bit = 0;
              while ((theBits << 31 - bit & 4294967295) === 0) {
                bit++;
              }
              if (x32 * 32 + bit < left) {
                left = x32 * 32 + bit;
              }
            }
            if (x32 * 32 + 31 > right) {
              let bit = 31;
              while (theBits >>> bit === 0) {
                bit--;
              }
              if (x32 * 32 + bit > right) {
                right = x32 * 32 + bit;
              }
            }
          }
        }
      }
      if (right < left || bottom < top) {
        return null;
      }
      return Int32Array.from([left, top, right - left + 1, bottom - top + 1]);
    }
    /**
     * This is useful in detecting a corner of a 'pure' barcode.
     *
     * @return {@code x,y} coordinate of top-left-most 1 bit, or null if it is all white
     */
    getTopLeftOnBit() {
      const rowSize = this.rowSize;
      const bits = this.bits;
      let bitsOffset = 0;
      while (bitsOffset < bits.length && bits[bitsOffset] === 0) {
        bitsOffset++;
      }
      if (bitsOffset === bits.length) {
        return null;
      }
      const y = bitsOffset / rowSize;
      let x = bitsOffset % rowSize * 32;
      const theBits = bits[bitsOffset];
      let bit = 0;
      while ((theBits << 31 - bit & 4294967295) === 0) {
        bit++;
      }
      x += bit;
      return Int32Array.from([x, y]);
    }
    getBottomRightOnBit() {
      const rowSize = this.rowSize;
      const bits = this.bits;
      let bitsOffset = bits.length - 1;
      while (bitsOffset >= 0 && bits[bitsOffset] === 0) {
        bitsOffset--;
      }
      if (bitsOffset < 0) {
        return null;
      }
      const y = Math.floor(bitsOffset / rowSize);
      let x = Math.floor(bitsOffset % rowSize) * 32;
      const theBits = bits[bitsOffset];
      let bit = 31;
      while (theBits >>> bit === 0) {
        bit--;
      }
      x += bit;
      return Int32Array.from([x, y]);
    }
    /**
     * @return The width of the matrix
     */
    getWidth() {
      return this.width;
    }
    /**
     * @return The height of the matrix
     */
    getHeight() {
      return this.height;
    }
    /**
     * @return The row size of the matrix
     */
    getRowSize() {
      return this.rowSize;
    }
    /*@Override*/
    equals(o) {
      if (!(o instanceof _BitMatrix)) {
        return false;
      }
      const other = o;
      return this.width === other.width && this.height === other.height && this.rowSize === other.rowSize && Arrays.equals(this.bits, other.bits);
    }
    /*@Override*/
    hashCode() {
      let hash = this.width;
      hash = 31 * hash + this.width;
      hash = 31 * hash + this.height;
      hash = 31 * hash + this.rowSize;
      hash = 31 * hash + Arrays.hashCode(this.bits);
      return hash;
    }
    /**
     * @return string representation using "X" for set and " " for unset bits
     */
    /*@Override*/
    // public toString(): string {
    //   return toString(": "X, "  ")
    // }
    /**
     * @param setString representation of a set bit
     * @param unsetString representation of an unset bit
     * @return string representation of entire matrix utilizing given strings
     */
    // public toString(setString: string = "X ", unsetString: string = "  "): string {
    //   return this.buildToString(setString, unsetString, "\n")
    // }
    /**
     * @param setString representation of a set bit
     * @param unsetString representation of an unset bit
     * @param lineSeparator newline character in string representation
     * @return string representation of entire matrix utilizing given strings and line separator
     * @deprecated call {@link #toString(String,String)} only, which uses \n line separator always
     */
    // @Deprecated
    toString(setString = "X ", unsetString = "  ", lineSeparator = "\n") {
      return this.buildToString(setString, unsetString, lineSeparator);
    }
    buildToString(setString, unsetString, lineSeparator) {
      let result = new StringBuilder();
      for (let y = 0, height = this.height; y < height; y++) {
        for (let x = 0, width = this.width; x < width; x++) {
          result.append(this.get(x, y) ? setString : unsetString);
        }
        result.append(lineSeparator);
      }
      return result.toString();
    }
    /*@Override*/
    clone() {
      return new _BitMatrix(this.width, this.height, this.rowSize, this.bits.slice());
    }
  };

  // node_modules/@zxing/library/es2015/core/NotFoundException.js
  var NotFoundException = class _NotFoundException extends Exception {
    static getNotFoundInstance() {
      return new _NotFoundException();
    }
  };
  NotFoundException.kind = "NotFoundException";

  // node_modules/@zxing/library/es2015/core/common/GlobalHistogramBinarizer.js
  var GlobalHistogramBinarizer = class _GlobalHistogramBinarizer extends Binarizer_default {
    constructor(source) {
      super(source);
      this.luminances = _GlobalHistogramBinarizer.EMPTY;
      this.buckets = new Int32Array(_GlobalHistogramBinarizer.LUMINANCE_BUCKETS);
    }
    // Applies simple sharpening to the row data to improve performance of the 1D Readers.
    /*@Override*/
    getBlackRow(y, row) {
      const source = this.getLuminanceSource();
      const width = source.getWidth();
      if (row === void 0 || row === null || row.getSize() < width) {
        row = new BitArray(width);
      } else {
        row.clear();
      }
      this.initArrays(width);
      const localLuminances = source.getRow(y, this.luminances);
      const localBuckets = this.buckets;
      for (let x = 0; x < width; x++) {
        localBuckets[(localLuminances[x] & 255) >> _GlobalHistogramBinarizer.LUMINANCE_SHIFT]++;
      }
      const blackPoint = _GlobalHistogramBinarizer.estimateBlackPoint(localBuckets);
      if (width < 3) {
        for (let x = 0; x < width; x++) {
          if ((localLuminances[x] & 255) < blackPoint) {
            row.set(x);
          }
        }
      } else {
        let left = localLuminances[0] & 255;
        let center = localLuminances[1] & 255;
        for (let x = 1; x < width - 1; x++) {
          const right = localLuminances[x + 1] & 255;
          if ((center * 4 - left - right) / 2 < blackPoint) {
            row.set(x);
          }
          left = center;
          center = right;
        }
      }
      return row;
    }
    // Does not sharpen the data, as this call is intended to only be used by 2D Readers.
    /*@Override*/
    getBlackMatrix() {
      const source = this.getLuminanceSource();
      const width = source.getWidth();
      const height = source.getHeight();
      const matrix = new BitMatrix(width, height);
      this.initArrays(width);
      const localBuckets = this.buckets;
      for (let y = 1; y < 5; y++) {
        const row = Math.floor(height * y / 5);
        const localLuminances2 = source.getRow(row, this.luminances);
        const right = Math.floor(width * 4 / 5);
        for (let x = Math.floor(width / 5); x < right; x++) {
          const pixel = localLuminances2[x] & 255;
          localBuckets[pixel >> _GlobalHistogramBinarizer.LUMINANCE_SHIFT]++;
        }
      }
      const blackPoint = _GlobalHistogramBinarizer.estimateBlackPoint(localBuckets);
      const localLuminances = source.getMatrix();
      for (let y = 0; y < height; y++) {
        const offset = y * width;
        for (let x = 0; x < width; x++) {
          const pixel = localLuminances[offset + x] & 255;
          if (pixel < blackPoint) {
            matrix.set(x, y);
          }
        }
      }
      return matrix;
    }
    /*@Override*/
    createBinarizer(source) {
      return new _GlobalHistogramBinarizer(source);
    }
    initArrays(luminanceSize) {
      if (this.luminances.length < luminanceSize) {
        this.luminances = new Uint8ClampedArray(luminanceSize);
      }
      const buckets = this.buckets;
      for (let x = 0; x < _GlobalHistogramBinarizer.LUMINANCE_BUCKETS; x++) {
        buckets[x] = 0;
      }
    }
    static estimateBlackPoint(buckets) {
      const numBuckets = buckets.length;
      let maxBucketCount = 0;
      let firstPeak = 0;
      let firstPeakSize = 0;
      for (let x = 0; x < numBuckets; x++) {
        if (buckets[x] > firstPeakSize) {
          firstPeak = x;
          firstPeakSize = buckets[x];
        }
        if (buckets[x] > maxBucketCount) {
          maxBucketCount = buckets[x];
        }
      }
      let secondPeak = 0;
      let secondPeakScore = 0;
      for (let x = 0; x < numBuckets; x++) {
        const distanceToBiggest = x - firstPeak;
        const score = buckets[x] * distanceToBiggest * distanceToBiggest;
        if (score > secondPeakScore) {
          secondPeak = x;
          secondPeakScore = score;
        }
      }
      if (firstPeak > secondPeak) {
        const temp = firstPeak;
        firstPeak = secondPeak;
        secondPeak = temp;
      }
      if (secondPeak - firstPeak <= numBuckets / 16) {
        throw new NotFoundException();
      }
      let bestValley = secondPeak - 1;
      let bestValleyScore = -1;
      for (let x = secondPeak - 1; x > firstPeak; x--) {
        const fromFirst = x - firstPeak;
        const score = fromFirst * fromFirst * (secondPeak - x) * (maxBucketCount - buckets[x]);
        if (score > bestValleyScore) {
          bestValley = x;
          bestValleyScore = score;
        }
      }
      return bestValley << _GlobalHistogramBinarizer.LUMINANCE_SHIFT;
    }
  };
  GlobalHistogramBinarizer.LUMINANCE_BITS = 5;
  GlobalHistogramBinarizer.LUMINANCE_SHIFT = 8 - GlobalHistogramBinarizer.LUMINANCE_BITS;
  GlobalHistogramBinarizer.LUMINANCE_BUCKETS = 1 << GlobalHistogramBinarizer.LUMINANCE_BITS;
  GlobalHistogramBinarizer.EMPTY = Uint8ClampedArray.from([0]);

  // node_modules/@zxing/library/es2015/core/common/HybridBinarizer.js
  var HybridBinarizer = class _HybridBinarizer extends GlobalHistogramBinarizer {
    constructor(source) {
      super(source);
      this.matrix = null;
    }
    /**
     * Calculates the final BitMatrix once for all requests. This could be called once from the
     * constructor instead, but there are some advantages to doing it lazily, such as making
     * profiling easier, and not doing heavy lifting when callers don't expect it.
     */
    /*@Override*/
    getBlackMatrix() {
      if (this.matrix !== null) {
        return this.matrix;
      }
      const source = this.getLuminanceSource();
      const width = source.getWidth();
      const height = source.getHeight();
      if (width >= _HybridBinarizer.MINIMUM_DIMENSION && height >= _HybridBinarizer.MINIMUM_DIMENSION) {
        const luminances = source.getMatrix();
        let subWidth = width >> _HybridBinarizer.BLOCK_SIZE_POWER;
        if ((width & _HybridBinarizer.BLOCK_SIZE_MASK) !== 0) {
          subWidth++;
        }
        let subHeight = height >> _HybridBinarizer.BLOCK_SIZE_POWER;
        if ((height & _HybridBinarizer.BLOCK_SIZE_MASK) !== 0) {
          subHeight++;
        }
        const blackPoints = _HybridBinarizer.calculateBlackPoints(luminances, subWidth, subHeight, width, height);
        const newMatrix = new BitMatrix(width, height);
        _HybridBinarizer.calculateThresholdForBlock(luminances, subWidth, subHeight, width, height, blackPoints, newMatrix);
        this.matrix = newMatrix;
      } else {
        this.matrix = super.getBlackMatrix();
      }
      return this.matrix;
    }
    /*@Override*/
    createBinarizer(source) {
      return new _HybridBinarizer(source);
    }
    /**
     * For each block in the image, calculate the average black point using a 5x5 grid
     * of the blocks around it. Also handles the corner cases (fractional blocks are computed based
     * on the last pixels in the row/column which are also used in the previous block).
     */
    static calculateThresholdForBlock(luminances, subWidth, subHeight, width, height, blackPoints, matrix) {
      const maxYOffset = height - _HybridBinarizer.BLOCK_SIZE;
      const maxXOffset = width - _HybridBinarizer.BLOCK_SIZE;
      for (let y = 0; y < subHeight; y++) {
        let yoffset = y << _HybridBinarizer.BLOCK_SIZE_POWER;
        if (yoffset > maxYOffset) {
          yoffset = maxYOffset;
        }
        const top = _HybridBinarizer.cap(y, 2, subHeight - 3);
        for (let x = 0; x < subWidth; x++) {
          let xoffset = x << _HybridBinarizer.BLOCK_SIZE_POWER;
          if (xoffset > maxXOffset) {
            xoffset = maxXOffset;
          }
          const left = _HybridBinarizer.cap(x, 2, subWidth - 3);
          let sum = 0;
          for (let z = -2; z <= 2; z++) {
            const blackRow = blackPoints[top + z];
            sum += blackRow[left - 2] + blackRow[left - 1] + blackRow[left] + blackRow[left + 1] + blackRow[left + 2];
          }
          const average = sum / 25;
          _HybridBinarizer.thresholdBlock(luminances, xoffset, yoffset, average, width, matrix);
        }
      }
    }
    static cap(value, min, max) {
      return value < min ? min : value > max ? max : value;
    }
    /**
     * Applies a single threshold to a block of pixels.
     */
    static thresholdBlock(luminances, xoffset, yoffset, threshold, stride, matrix) {
      for (let y = 0, offset = yoffset * stride + xoffset; y < _HybridBinarizer.BLOCK_SIZE; y++, offset += stride) {
        for (let x = 0; x < _HybridBinarizer.BLOCK_SIZE; x++) {
          if ((luminances[offset + x] & 255) <= threshold) {
            matrix.set(xoffset + x, yoffset + y);
          }
        }
      }
    }
    /**
     * Calculates a single black point for each block of pixels and saves it away.
     * See the following thread for a discussion of this algorithm:
     *  http://groups.google.com/group/zxing/browse_thread/thread/d06efa2c35a7ddc0
     */
    static calculateBlackPoints(luminances, subWidth, subHeight, width, height) {
      const maxYOffset = height - _HybridBinarizer.BLOCK_SIZE;
      const maxXOffset = width - _HybridBinarizer.BLOCK_SIZE;
      const blackPoints = new Array(subHeight);
      for (let y = 0; y < subHeight; y++) {
        blackPoints[y] = new Int32Array(subWidth);
        let yoffset = y << _HybridBinarizer.BLOCK_SIZE_POWER;
        if (yoffset > maxYOffset) {
          yoffset = maxYOffset;
        }
        for (let x = 0; x < subWidth; x++) {
          let xoffset = x << _HybridBinarizer.BLOCK_SIZE_POWER;
          if (xoffset > maxXOffset) {
            xoffset = maxXOffset;
          }
          let sum = 0;
          let min = 255;
          let max = 0;
          for (let yy = 0, offset = yoffset * width + xoffset; yy < _HybridBinarizer.BLOCK_SIZE; yy++, offset += width) {
            for (let xx = 0; xx < _HybridBinarizer.BLOCK_SIZE; xx++) {
              const pixel = luminances[offset + xx] & 255;
              sum += pixel;
              if (pixel < min) {
                min = pixel;
              }
              if (pixel > max) {
                max = pixel;
              }
            }
            if (max - min > _HybridBinarizer.MIN_DYNAMIC_RANGE) {
              for (yy++, offset += width; yy < _HybridBinarizer.BLOCK_SIZE; yy++, offset += width) {
                for (let xx = 0; xx < _HybridBinarizer.BLOCK_SIZE; xx++) {
                  sum += luminances[offset + xx] & 255;
                }
              }
            }
          }
          let average = sum >> _HybridBinarizer.BLOCK_SIZE_POWER * 2;
          if (max - min <= _HybridBinarizer.MIN_DYNAMIC_RANGE) {
            average = min / 2;
            if (y > 0 && x > 0) {
              const averageNeighborBlackPoint = (blackPoints[y - 1][x] + 2 * blackPoints[y][x - 1] + blackPoints[y - 1][x - 1]) / 4;
              if (min < averageNeighborBlackPoint) {
                average = averageNeighborBlackPoint;
              }
            }
          }
          blackPoints[y][x] = average;
        }
      }
      return blackPoints;
    }
  };
  HybridBinarizer.BLOCK_SIZE_POWER = 3;
  HybridBinarizer.BLOCK_SIZE = 1 << HybridBinarizer.BLOCK_SIZE_POWER;
  HybridBinarizer.BLOCK_SIZE_MASK = HybridBinarizer.BLOCK_SIZE - 1;
  HybridBinarizer.MINIMUM_DIMENSION = HybridBinarizer.BLOCK_SIZE * 5;
  HybridBinarizer.MIN_DYNAMIC_RANGE = 24;

  // node_modules/@zxing/library/es2015/core/LuminanceSource.js
  var LuminanceSource = class {
    constructor(width, height) {
      this.width = width;
      this.height = height;
    }
    /**
     * @return The width of the bitmap.
     */
    getWidth() {
      return this.width;
    }
    /**
     * @return The height of the bitmap.
     */
    getHeight() {
      return this.height;
    }
    /**
     * @return Whether this subclass supports cropping.
     */
    isCropSupported() {
      return false;
    }
    /**
     * Returns a new object with cropped image data. Implementations may keep a reference to the
     * original data rather than a copy. Only callable if isCropSupported() is true.
     *
     * @param left The left coordinate, which must be in [0,getWidth())
     * @param top The top coordinate, which must be in [0,getHeight())
     * @param width The width of the rectangle to crop.
     * @param height The height of the rectangle to crop.
     * @return A cropped version of this object.
     */
    crop(left, top, width, height) {
      throw new UnsupportedOperationException("This luminance source does not support cropping.");
    }
    /**
     * @return Whether this subclass supports counter-clockwise rotation.
     */
    isRotateSupported() {
      return false;
    }
    /**
     * Returns a new object with rotated image data by 90 degrees counterclockwise.
     * Only callable if {@link #isRotateSupported()} is true.
     *
     * @return A rotated version of this object.
     */
    rotateCounterClockwise() {
      throw new UnsupportedOperationException("This luminance source does not support rotation by 90 degrees.");
    }
    /**
     * Returns a new object with rotated image data by 45 degrees counterclockwise.
     * Only callable if {@link #isRotateSupported()} is true.
     *
     * @return A rotated version of this object.
     */
    rotateCounterClockwise45() {
      throw new UnsupportedOperationException("This luminance source does not support rotation by 45 degrees.");
    }
    /*@Override*/
    toString() {
      const row = new Uint8ClampedArray(this.width);
      let result = new StringBuilder();
      for (let y = 0; y < this.height; y++) {
        const sourceRow = this.getRow(y, row);
        for (let x = 0; x < this.width; x++) {
          const luminance = sourceRow[x] & 255;
          let c;
          if (luminance < 64) {
            c = "#";
          } else if (luminance < 128) {
            c = "+";
          } else if (luminance < 192) {
            c = ".";
          } else {
            c = " ";
          }
          result.append(c);
        }
        result.append("\n");
      }
      return result.toString();
    }
  };
  var LuminanceSource_default = LuminanceSource;

  // node_modules/@zxing/library/es2015/core/InvertedLuminanceSource.js
  var InvertedLuminanceSource = class _InvertedLuminanceSource extends LuminanceSource_default {
    constructor(delegate) {
      super(delegate.getWidth(), delegate.getHeight());
      this.delegate = delegate;
    }
    /*@Override*/
    getRow(y, row) {
      const sourceRow = this.delegate.getRow(y, row);
      const width = this.getWidth();
      for (let i = 0; i < width; i++) {
        sourceRow[i] = /*(byte)*/
        255 - (sourceRow[i] & 255);
      }
      return sourceRow;
    }
    /*@Override*/
    getMatrix() {
      const matrix = this.delegate.getMatrix();
      const length = this.getWidth() * this.getHeight();
      const invertedMatrix = new Uint8ClampedArray(length);
      for (let i = 0; i < length; i++) {
        invertedMatrix[i] = /*(byte)*/
        255 - (matrix[i] & 255);
      }
      return invertedMatrix;
    }
    /*@Override*/
    isCropSupported() {
      return this.delegate.isCropSupported();
    }
    /*@Override*/
    crop(left, top, width, height) {
      return new _InvertedLuminanceSource(this.delegate.crop(left, top, width, height));
    }
    /*@Override*/
    isRotateSupported() {
      return this.delegate.isRotateSupported();
    }
    /**
     * @return original delegate {@link LuminanceSource} since invert undoes itself
     */
    /*@Override*/
    invert() {
      return this.delegate;
    }
    /*@Override*/
    rotateCounterClockwise() {
      return new _InvertedLuminanceSource(this.delegate.rotateCounterClockwise());
    }
    /*@Override*/
    rotateCounterClockwise45() {
      return new _InvertedLuminanceSource(this.delegate.rotateCounterClockwise45());
    }
  };

  // node_modules/@zxing/library/es2015/core/RGBLuminanceSource.js
  var RGBLuminanceSource = class _RGBLuminanceSource extends LuminanceSource_default {
    constructor(luminances, width, height, dataWidth, dataHeight, left, top) {
      super(width, height);
      this.dataWidth = dataWidth;
      this.dataHeight = dataHeight;
      this.left = left;
      this.top = top;
      if (luminances.BYTES_PER_ELEMENT === 4) {
        const size = width * height;
        const luminancesUint8Array = new Uint8ClampedArray(size);
        for (let offset = 0; offset < size; offset++) {
          const pixel = luminances[offset];
          const r = pixel >> 16 & 255;
          const g2 = pixel >> 7 & 510;
          const b = pixel & 255;
          luminancesUint8Array[offset] = /*(byte) */
          (r + g2 + b) / 4 & 255;
        }
        this.luminances = luminancesUint8Array;
      } else {
        this.luminances = luminances;
      }
      if (void 0 === dataWidth) {
        this.dataWidth = width;
      }
      if (void 0 === dataHeight) {
        this.dataHeight = height;
      }
      if (void 0 === left) {
        this.left = 0;
      }
      if (void 0 === top) {
        this.top = 0;
      }
      if (this.left + width > this.dataWidth || this.top + height > this.dataHeight) {
        throw new IllegalArgumentException("Crop rectangle does not fit within image data.");
      }
    }
    /*@Override*/
    getRow(y, row) {
      if (y < 0 || y >= this.getHeight()) {
        throw new IllegalArgumentException("Requested row is outside the image: " + y);
      }
      const width = this.getWidth();
      if (row === null || row === void 0 || row.length < width) {
        row = new Uint8ClampedArray(width);
      }
      const offset = (y + this.top) * this.dataWidth + this.left;
      System.arraycopy(this.luminances, offset, row, 0, width);
      return row;
    }
    /*@Override*/
    getMatrix() {
      const width = this.getWidth();
      const height = this.getHeight();
      if (width === this.dataWidth && height === this.dataHeight) {
        return this.luminances;
      }
      const area = width * height;
      const matrix = new Uint8ClampedArray(area);
      let inputOffset = this.top * this.dataWidth + this.left;
      if (width === this.dataWidth) {
        System.arraycopy(this.luminances, inputOffset, matrix, 0, area);
        return matrix;
      }
      for (let y = 0; y < height; y++) {
        const outputOffset = y * width;
        System.arraycopy(this.luminances, inputOffset, matrix, outputOffset, width);
        inputOffset += this.dataWidth;
      }
      return matrix;
    }
    /*@Override*/
    isCropSupported() {
      return true;
    }
    /*@Override*/
    crop(left, top, width, height) {
      return new _RGBLuminanceSource(this.luminances, width, height, this.dataWidth, this.dataHeight, this.left + left, this.top + top);
    }
    invert() {
      return new InvertedLuminanceSource(this);
    }
  };

  // node_modules/@zxing/library/es2015/core/BarcodeFormat.js
  var BarcodeFormat;
  (function(BarcodeFormat2) {
    BarcodeFormat2[BarcodeFormat2["AZTEC"] = 0] = "AZTEC";
    BarcodeFormat2[BarcodeFormat2["CODABAR"] = 1] = "CODABAR";
    BarcodeFormat2[BarcodeFormat2["CODE_39"] = 2] = "CODE_39";
    BarcodeFormat2[BarcodeFormat2["CODE_93"] = 3] = "CODE_93";
    BarcodeFormat2[BarcodeFormat2["CODE_128"] = 4] = "CODE_128";
    BarcodeFormat2[BarcodeFormat2["DATA_MATRIX"] = 5] = "DATA_MATRIX";
    BarcodeFormat2[BarcodeFormat2["EAN_8"] = 6] = "EAN_8";
    BarcodeFormat2[BarcodeFormat2["EAN_13"] = 7] = "EAN_13";
    BarcodeFormat2[BarcodeFormat2["ITF"] = 8] = "ITF";
    BarcodeFormat2[BarcodeFormat2["MAXICODE"] = 9] = "MAXICODE";
    BarcodeFormat2[BarcodeFormat2["PDF_417"] = 10] = "PDF_417";
    BarcodeFormat2[BarcodeFormat2["QR_CODE"] = 11] = "QR_CODE";
    BarcodeFormat2[BarcodeFormat2["RSS_14"] = 12] = "RSS_14";
    BarcodeFormat2[BarcodeFormat2["RSS_EXPANDED"] = 13] = "RSS_EXPANDED";
    BarcodeFormat2[BarcodeFormat2["UPC_A"] = 14] = "UPC_A";
    BarcodeFormat2[BarcodeFormat2["UPC_E"] = 15] = "UPC_E";
    BarcodeFormat2[BarcodeFormat2["UPC_EAN_EXTENSION"] = 16] = "UPC_EAN_EXTENSION";
  })(BarcodeFormat || (BarcodeFormat = {}));
  var BarcodeFormat_default = BarcodeFormat;

  // node_modules/@zxing/library/es2015/core/Result.js
  var Result = class {
    // public constructor(private text: string,
    //               Uint8Array rawBytes,
    //               ResultPoconst resultPoints: Int32Array,
    //               BarcodeFormat format) {
    //   this(text, rawBytes, resultPoints, format, System.currentTimeMillis())
    // }
    // public constructor(text: string,
    //               Uint8Array rawBytes,
    //               ResultPoconst resultPoints: Int32Array,
    //               BarcodeFormat format,
    //               long timestamp) {
    //   this(text, rawBytes, rawBytes == null ? 0 : 8 * rawBytes.length,
    //        resultPoints, format, timestamp)
    // }
    constructor(text, rawBytes, numBits = rawBytes == null ? 0 : 8 * rawBytes.length, resultPoints, format, timestamp = System.currentTimeMillis()) {
      this.text = text;
      this.rawBytes = rawBytes;
      this.numBits = numBits;
      this.resultPoints = resultPoints;
      this.format = format;
      this.timestamp = timestamp;
      this.text = text;
      this.rawBytes = rawBytes;
      if (void 0 === numBits || null === numBits) {
        this.numBits = rawBytes === null || rawBytes === void 0 ? 0 : 8 * rawBytes.length;
      } else {
        this.numBits = numBits;
      }
      this.resultPoints = resultPoints;
      this.format = format;
      this.resultMetadata = null;
      if (void 0 === timestamp || null === timestamp) {
        this.timestamp = System.currentTimeMillis();
      } else {
        this.timestamp = timestamp;
      }
    }
    /**
     * @return raw text encoded by the barcode
     */
    getText() {
      return this.text;
    }
    /**
     * @return raw bytes encoded by the barcode, if applicable, otherwise {@code null}
     */
    getRawBytes() {
      return this.rawBytes;
    }
    /**
     * @return how many bits of {@link #getRawBytes()} are valid; typically 8 times its length
     * @since 3.3.0
     */
    getNumBits() {
      return this.numBits;
    }
    /**
     * @return points related to the barcode in the image. These are typically points
     *         identifying finder patterns or the corners of the barcode. The exact meaning is
     *         specific to the type of barcode that was decoded.
     */
    getResultPoints() {
      return this.resultPoints;
    }
    /**
     * @return {@link BarcodeFormat} representing the format of the barcode that was decoded
     */
    getBarcodeFormat() {
      return this.format;
    }
    /**
     * @return {@link Map} mapping {@link ResultMetadataType} keys to values. May be
     *   {@code null}. This contains optional metadata about what was detected about the barcode,
     *   like orientation.
     */
    getResultMetadata() {
      return this.resultMetadata;
    }
    putMetadata(type, value) {
      if (this.resultMetadata === null) {
        this.resultMetadata = /* @__PURE__ */ new Map();
      }
      this.resultMetadata.set(type, value);
    }
    putAllMetadata(metadata) {
      if (metadata !== null) {
        if (this.resultMetadata === null) {
          this.resultMetadata = metadata;
        } else {
          this.resultMetadata = new Map(metadata);
        }
      }
    }
    addResultPoints(newPoints) {
      const oldPoints = this.resultPoints;
      if (oldPoints === null) {
        this.resultPoints = newPoints;
      } else if (newPoints !== null && newPoints.length > 0) {
        const allPoints = new Array(oldPoints.length + newPoints.length);
        System.arraycopy(oldPoints, 0, allPoints, 0, oldPoints.length);
        System.arraycopy(newPoints, 0, allPoints, oldPoints.length, newPoints.length);
        this.resultPoints = allPoints;
      }
    }
    getTimestamp() {
      return this.timestamp;
    }
    /*@Override*/
    toString() {
      return this.text;
    }
  };

  // node_modules/@zxing/library/es2015/core/ResultMetadataType.js
  var ResultMetadataType;
  (function(ResultMetadataType2) {
    ResultMetadataType2[ResultMetadataType2["OTHER"] = 0] = "OTHER";
    ResultMetadataType2[ResultMetadataType2["ORIENTATION"] = 1] = "ORIENTATION";
    ResultMetadataType2[ResultMetadataType2["BYTE_SEGMENTS"] = 2] = "BYTE_SEGMENTS";
    ResultMetadataType2[ResultMetadataType2["ERROR_CORRECTION_LEVEL"] = 3] = "ERROR_CORRECTION_LEVEL";
    ResultMetadataType2[ResultMetadataType2["ISSUE_NUMBER"] = 4] = "ISSUE_NUMBER";
    ResultMetadataType2[ResultMetadataType2["SUGGESTED_PRICE"] = 5] = "SUGGESTED_PRICE";
    ResultMetadataType2[ResultMetadataType2["POSSIBLE_COUNTRY"] = 6] = "POSSIBLE_COUNTRY";
    ResultMetadataType2[ResultMetadataType2["UPC_EAN_EXTENSION"] = 7] = "UPC_EAN_EXTENSION";
    ResultMetadataType2[ResultMetadataType2["PDF417_EXTRA_METADATA"] = 8] = "PDF417_EXTRA_METADATA";
    ResultMetadataType2[ResultMetadataType2["STRUCTURED_APPEND_SEQUENCE"] = 9] = "STRUCTURED_APPEND_SEQUENCE";
    ResultMetadataType2[ResultMetadataType2["STRUCTURED_APPEND_PARITY"] = 10] = "STRUCTURED_APPEND_PARITY";
  })(ResultMetadataType || (ResultMetadataType = {}));
  var ResultMetadataType_default = ResultMetadataType;

  // node_modules/@zxing/library/es2015/core/ChecksumException.js
  var ChecksumException = class _ChecksumException extends Exception {
    static getChecksumInstance() {
      return new _ChecksumException();
    }
  };
  ChecksumException.kind = "ChecksumException";

  // node_modules/@zxing/library/es2015/core/common/reedsolomon/AbstractGenericGF.js
  var AbstractGenericGF = class {
    /**
     * @return 2 to the power of a in GF(size)
     */
    exp(a) {
      return this.expTable[a];
    }
    /**
     * @return base 2 log of a in GF(size)
     */
    log(a) {
      if (a === 0) {
        throw new IllegalArgumentException();
      }
      return this.logTable[a];
    }
    /**
     * Implements both addition and subtraction -- they are the same in GF(size).
     *
     * @return sum/difference of a and b
     */
    static addOrSubtract(a, b) {
      return a ^ b;
    }
  };

  // node_modules/@zxing/library/es2015/core/common/reedsolomon/GenericGFPoly.js
  var GenericGFPoly = class _GenericGFPoly {
    /**
     * @param field the {@link GenericGF} instance representing the field to use
     * to perform computations
     * @param coefficients coefficients as ints representing elements of GF(size), arranged
     * from most significant (highest-power term) coefficient to least significant
     * @throws IllegalArgumentException if argument is null or empty,
     * or if leading coefficient is 0 and this is not a
     * constant polynomial (that is, it is not the monomial "0")
     */
    constructor(field, coefficients) {
      if (coefficients.length === 0) {
        throw new IllegalArgumentException();
      }
      this.field = field;
      const coefficientsLength = coefficients.length;
      if (coefficientsLength > 1 && coefficients[0] === 0) {
        let firstNonZero = 1;
        while (firstNonZero < coefficientsLength && coefficients[firstNonZero] === 0) {
          firstNonZero++;
        }
        if (firstNonZero === coefficientsLength) {
          this.coefficients = Int32Array.from([0]);
        } else {
          this.coefficients = new Int32Array(coefficientsLength - firstNonZero);
          System.arraycopy(coefficients, firstNonZero, this.coefficients, 0, this.coefficients.length);
        }
      } else {
        this.coefficients = coefficients;
      }
    }
    getCoefficients() {
      return this.coefficients;
    }
    /**
     * @return degree of this polynomial
     */
    getDegree() {
      return this.coefficients.length - 1;
    }
    /**
     * @return true iff this polynomial is the monomial "0"
     */
    isZero() {
      return this.coefficients[0] === 0;
    }
    /**
     * @return coefficient of x^degree term in this polynomial
     */
    getCoefficient(degree) {
      return this.coefficients[this.coefficients.length - 1 - degree];
    }
    /**
     * @return evaluation of this polynomial at a given point
     */
    evaluateAt(a) {
      if (a === 0) {
        return this.getCoefficient(0);
      }
      const coefficients = this.coefficients;
      let result;
      if (a === 1) {
        result = 0;
        for (let i = 0, length = coefficients.length; i !== length; i++) {
          const coefficient = coefficients[i];
          result = AbstractGenericGF.addOrSubtract(result, coefficient);
        }
        return result;
      }
      result = coefficients[0];
      const size = coefficients.length;
      const field = this.field;
      for (let i = 1; i < size; i++) {
        result = AbstractGenericGF.addOrSubtract(field.multiply(a, result), coefficients[i]);
      }
      return result;
    }
    addOrSubtract(other) {
      if (!this.field.equals(other.field)) {
        throw new IllegalArgumentException("GenericGFPolys do not have same GenericGF field");
      }
      if (this.isZero()) {
        return other;
      }
      if (other.isZero()) {
        return this;
      }
      let smallerCoefficients = this.coefficients;
      let largerCoefficients = other.coefficients;
      if (smallerCoefficients.length > largerCoefficients.length) {
        const temp = smallerCoefficients;
        smallerCoefficients = largerCoefficients;
        largerCoefficients = temp;
      }
      let sumDiff = new Int32Array(largerCoefficients.length);
      const lengthDiff = largerCoefficients.length - smallerCoefficients.length;
      System.arraycopy(largerCoefficients, 0, sumDiff, 0, lengthDiff);
      for (let i = lengthDiff; i < largerCoefficients.length; i++) {
        sumDiff[i] = AbstractGenericGF.addOrSubtract(smallerCoefficients[i - lengthDiff], largerCoefficients[i]);
      }
      return new _GenericGFPoly(this.field, sumDiff);
    }
    multiply(other) {
      if (!this.field.equals(other.field)) {
        throw new IllegalArgumentException("GenericGFPolys do not have same GenericGF field");
      }
      if (this.isZero() || other.isZero()) {
        return this.field.getZero();
      }
      const aCoefficients = this.coefficients;
      const aLength = aCoefficients.length;
      const bCoefficients = other.coefficients;
      const bLength = bCoefficients.length;
      const product = new Int32Array(aLength + bLength - 1);
      const field = this.field;
      for (let i = 0; i < aLength; i++) {
        const aCoeff = aCoefficients[i];
        for (let j = 0; j < bLength; j++) {
          product[i + j] = AbstractGenericGF.addOrSubtract(product[i + j], field.multiply(aCoeff, bCoefficients[j]));
        }
      }
      return new _GenericGFPoly(field, product);
    }
    multiplyScalar(scalar) {
      if (scalar === 0) {
        return this.field.getZero();
      }
      if (scalar === 1) {
        return this;
      }
      const size = this.coefficients.length;
      const field = this.field;
      const product = new Int32Array(size);
      const coefficients = this.coefficients;
      for (let i = 0; i < size; i++) {
        product[i] = field.multiply(coefficients[i], scalar);
      }
      return new _GenericGFPoly(field, product);
    }
    multiplyByMonomial(degree, coefficient) {
      if (degree < 0) {
        throw new IllegalArgumentException();
      }
      if (coefficient === 0) {
        return this.field.getZero();
      }
      const coefficients = this.coefficients;
      const size = coefficients.length;
      const product = new Int32Array(size + degree);
      const field = this.field;
      for (let i = 0; i < size; i++) {
        product[i] = field.multiply(coefficients[i], coefficient);
      }
      return new _GenericGFPoly(field, product);
    }
    divide(other) {
      if (!this.field.equals(other.field)) {
        throw new IllegalArgumentException("GenericGFPolys do not have same GenericGF field");
      }
      if (other.isZero()) {
        throw new IllegalArgumentException("Divide by 0");
      }
      const field = this.field;
      let quotient = field.getZero();
      let remainder = this;
      const denominatorLeadingTerm = other.getCoefficient(other.getDegree());
      const inverseDenominatorLeadingTerm = field.inverse(denominatorLeadingTerm);
      while (remainder.getDegree() >= other.getDegree() && !remainder.isZero()) {
        const degreeDifference = remainder.getDegree() - other.getDegree();
        const scale = field.multiply(remainder.getCoefficient(remainder.getDegree()), inverseDenominatorLeadingTerm);
        const term = other.multiplyByMonomial(degreeDifference, scale);
        const iterationQuotient = field.buildMonomial(degreeDifference, scale);
        quotient = quotient.addOrSubtract(iterationQuotient);
        remainder = remainder.addOrSubtract(term);
      }
      return [quotient, remainder];
    }
    /*@Override*/
    toString() {
      let result = "";
      for (let degree = this.getDegree(); degree >= 0; degree--) {
        let coefficient = this.getCoefficient(degree);
        if (coefficient !== 0) {
          if (coefficient < 0) {
            result += " - ";
            coefficient = -coefficient;
          } else {
            if (result.length > 0) {
              result += " + ";
            }
          }
          if (degree === 0 || coefficient !== 1) {
            const alphaPower = this.field.log(coefficient);
            if (alphaPower === 0) {
              result += "1";
            } else if (alphaPower === 1) {
              result += "a";
            } else {
              result += "a^";
              result += alphaPower;
            }
          }
          if (degree !== 0) {
            if (degree === 1) {
              result += "x";
            } else {
              result += "x^";
              result += degree;
            }
          }
        }
      }
      return result;
    }
  };

  // node_modules/@zxing/library/es2015/core/ArithmeticException.js
  var ArithmeticException = class extends Exception {
  };
  ArithmeticException.kind = "ArithmeticException";

  // node_modules/@zxing/library/es2015/core/common/reedsolomon/GenericGF.js
  var GenericGF = class extends AbstractGenericGF {
    /**
     * Create a representation of GF(size) using the given primitive polynomial.
     *
     * @param primitive irreducible polynomial whose coefficients are represented by
     *  the bits of an int, where the least-significant bit represents the constant
     *  coefficient
     * @param size the size of the field
     * @param b the factor b in the generator polynomial can be 0- or 1-based
     *  (g(x) = (x+a^b)(x+a^(b+1))...(x+a^(b+2t-1))).
     *  In most cases it should be 1, but for QR code it is 0.
     */
    constructor(primitive, size, generatorBase) {
      super();
      this.primitive = primitive;
      this.size = size;
      this.generatorBase = generatorBase;
      const expTable = new Int32Array(size);
      let x = 1;
      for (let i = 0; i < size; i++) {
        expTable[i] = x;
        x *= 2;
        if (x >= size) {
          x ^= primitive;
          x &= size - 1;
        }
      }
      this.expTable = expTable;
      const logTable = new Int32Array(size);
      for (let i = 0; i < size - 1; i++) {
        logTable[expTable[i]] = i;
      }
      this.logTable = logTable;
      this.zero = new GenericGFPoly(this, Int32Array.from([0]));
      this.one = new GenericGFPoly(this, Int32Array.from([1]));
    }
    getZero() {
      return this.zero;
    }
    getOne() {
      return this.one;
    }
    /**
     * @return the monomial representing coefficient * x^degree
     */
    buildMonomial(degree, coefficient) {
      if (degree < 0) {
        throw new IllegalArgumentException();
      }
      if (coefficient === 0) {
        return this.zero;
      }
      const coefficients = new Int32Array(degree + 1);
      coefficients[0] = coefficient;
      return new GenericGFPoly(this, coefficients);
    }
    /**
     * @return multiplicative inverse of a
     */
    inverse(a) {
      if (a === 0) {
        throw new ArithmeticException();
      }
      return this.expTable[this.size - this.logTable[a] - 1];
    }
    /**
     * @return product of a and b in GF(size)
     */
    multiply(a, b) {
      if (a === 0 || b === 0) {
        return 0;
      }
      return this.expTable[(this.logTable[a] + this.logTable[b]) % (this.size - 1)];
    }
    getSize() {
      return this.size;
    }
    getGeneratorBase() {
      return this.generatorBase;
    }
    /*@Override*/
    toString() {
      return "GF(0x" + Integer.toHexString(this.primitive) + "," + this.size + ")";
    }
    equals(o) {
      return o === this;
    }
  };
  GenericGF.AZTEC_DATA_12 = new GenericGF(4201, 4096, 1);
  GenericGF.AZTEC_DATA_10 = new GenericGF(1033, 1024, 1);
  GenericGF.AZTEC_DATA_6 = new GenericGF(67, 64, 1);
  GenericGF.AZTEC_PARAM = new GenericGF(19, 16, 1);
  GenericGF.QR_CODE_FIELD_256 = new GenericGF(285, 256, 0);
  GenericGF.DATA_MATRIX_FIELD_256 = new GenericGF(301, 256, 1);
  GenericGF.AZTEC_DATA_8 = GenericGF.DATA_MATRIX_FIELD_256;
  GenericGF.MAXICODE_FIELD_64 = GenericGF.AZTEC_DATA_6;

  // node_modules/@zxing/library/es2015/core/ReedSolomonException.js
  var ReedSolomonException = class extends Exception {
  };
  ReedSolomonException.kind = "ReedSolomonException";

  // node_modules/@zxing/library/es2015/core/IllegalStateException.js
  var IllegalStateException = class extends Exception {
  };
  IllegalStateException.kind = "IllegalStateException";

  // node_modules/@zxing/library/es2015/core/common/reedsolomon/ReedSolomonDecoder.js
  var ReedSolomonDecoder = class {
    constructor(field) {
      this.field = field;
    }
    /**
     * <p>Decodes given set of received codewords, which include both data and error-correction
     * codewords. Really, this means it uses Reed-Solomon to detect and correct errors, in-place,
     * in the input.</p>
     *
     * @param received data and error-correction codewords
     * @param twoS number of error-correction codewords available
     * @throws ReedSolomonException if decoding fails for any reason
     */
    decode(received, twoS) {
      const field = this.field;
      const poly = new GenericGFPoly(field, received);
      const syndromeCoefficients = new Int32Array(twoS);
      let noError = true;
      for (let i = 0; i < twoS; i++) {
        const evalResult = poly.evaluateAt(field.exp(i + field.getGeneratorBase()));
        syndromeCoefficients[syndromeCoefficients.length - 1 - i] = evalResult;
        if (evalResult !== 0) {
          noError = false;
        }
      }
      if (noError) {
        return;
      }
      const syndrome = new GenericGFPoly(field, syndromeCoefficients);
      const sigmaOmega = this.runEuclideanAlgorithm(field.buildMonomial(twoS, 1), syndrome, twoS);
      const sigma = sigmaOmega[0];
      const omega = sigmaOmega[1];
      const errorLocations = this.findErrorLocations(sigma);
      const errorMagnitudes = this.findErrorMagnitudes(omega, errorLocations);
      for (let i = 0; i < errorLocations.length; i++) {
        const position = received.length - 1 - field.log(errorLocations[i]);
        if (position < 0) {
          throw new ReedSolomonException("Bad error location");
        }
        received[position] = GenericGF.addOrSubtract(received[position], errorMagnitudes[i]);
      }
    }
    runEuclideanAlgorithm(a, b, R) {
      if (a.getDegree() < b.getDegree()) {
        const temp = a;
        a = b;
        b = temp;
      }
      const field = this.field;
      let rLast = a;
      let r = b;
      let tLast = field.getZero();
      let t = field.getOne();
      while (r.getDegree() >= (R / 2 | 0)) {
        let rLastLast = rLast;
        let tLastLast = tLast;
        rLast = r;
        tLast = t;
        if (rLast.isZero()) {
          throw new ReedSolomonException("r_{i-1} was zero");
        }
        r = rLastLast;
        let q = field.getZero();
        const denominatorLeadingTerm = rLast.getCoefficient(rLast.getDegree());
        const dltInverse = field.inverse(denominatorLeadingTerm);
        while (r.getDegree() >= rLast.getDegree() && !r.isZero()) {
          const degreeDiff = r.getDegree() - rLast.getDegree();
          const scale = field.multiply(r.getCoefficient(r.getDegree()), dltInverse);
          q = q.addOrSubtract(field.buildMonomial(degreeDiff, scale));
          r = r.addOrSubtract(rLast.multiplyByMonomial(degreeDiff, scale));
        }
        t = q.multiply(tLast).addOrSubtract(tLastLast);
        if (r.getDegree() >= rLast.getDegree()) {
          throw new IllegalStateException("Division algorithm failed to reduce polynomial?");
        }
      }
      const sigmaTildeAtZero = t.getCoefficient(0);
      if (sigmaTildeAtZero === 0) {
        throw new ReedSolomonException("sigmaTilde(0) was zero");
      }
      const inverse = field.inverse(sigmaTildeAtZero);
      const sigma = t.multiplyScalar(inverse);
      const omega = r.multiplyScalar(inverse);
      return [sigma, omega];
    }
    findErrorLocations(errorLocator) {
      const numErrors = errorLocator.getDegree();
      if (numErrors === 1) {
        return Int32Array.from([errorLocator.getCoefficient(1)]);
      }
      const result = new Int32Array(numErrors);
      let e = 0;
      const field = this.field;
      for (let i = 1; i < field.getSize() && e < numErrors; i++) {
        if (errorLocator.evaluateAt(i) === 0) {
          result[e] = field.inverse(i);
          e++;
        }
      }
      if (e !== numErrors) {
        throw new ReedSolomonException("Error locator degree does not match number of roots");
      }
      return result;
    }
    findErrorMagnitudes(errorEvaluator, errorLocations) {
      const s = errorLocations.length;
      const result = new Int32Array(s);
      const field = this.field;
      for (let i = 0; i < s; i++) {
        const xiInverse = field.inverse(errorLocations[i]);
        let denominator = 1;
        for (let j = 0; j < s; j++) {
          if (i !== j) {
            const term = field.multiply(errorLocations[j], xiInverse);
            const termPlus1 = (term & 1) === 0 ? term | 1 : term & ~1;
            denominator = field.multiply(denominator, termPlus1);
          }
        }
        result[i] = field.multiply(errorEvaluator.evaluateAt(xiInverse), field.inverse(denominator));
        if (field.getGeneratorBase() !== 0) {
          result[i] = field.multiply(result[i], xiInverse);
        }
      }
      return result;
    }
  };

  // node_modules/@zxing/library/es2015/core/ArgumentException.js
  var ArgumentException = class extends Exception {
  };
  ArgumentException.kind = "ArgumentException";

  // node_modules/@zxing/library/es2015/core/qrcode/decoder/ErrorCorrectionLevel.js
  var ErrorCorrectionLevelValues;
  (function(ErrorCorrectionLevelValues2) {
    ErrorCorrectionLevelValues2[ErrorCorrectionLevelValues2["L"] = 0] = "L";
    ErrorCorrectionLevelValues2[ErrorCorrectionLevelValues2["M"] = 1] = "M";
    ErrorCorrectionLevelValues2[ErrorCorrectionLevelValues2["Q"] = 2] = "Q";
    ErrorCorrectionLevelValues2[ErrorCorrectionLevelValues2["H"] = 3] = "H";
  })(ErrorCorrectionLevelValues || (ErrorCorrectionLevelValues = {}));
  var ErrorCorrectionLevel = class _ErrorCorrectionLevel {
    constructor(value, stringValue, bits) {
      this.value = value;
      this.stringValue = stringValue;
      this.bits = bits;
      _ErrorCorrectionLevel.FOR_BITS.set(bits, this);
      _ErrorCorrectionLevel.FOR_VALUE.set(value, this);
    }
    getValue() {
      return this.value;
    }
    getBits() {
      return this.bits;
    }
    static fromString(s) {
      switch (s) {
        case "L":
          return _ErrorCorrectionLevel.L;
        case "M":
          return _ErrorCorrectionLevel.M;
        case "Q":
          return _ErrorCorrectionLevel.Q;
        case "H":
          return _ErrorCorrectionLevel.H;
        default:
          throw new ArgumentException(s + "not available");
      }
    }
    toString() {
      return this.stringValue;
    }
    equals(o) {
      if (!(o instanceof _ErrorCorrectionLevel)) {
        return false;
      }
      const other = o;
      return this.value === other.value;
    }
    /**
     * @param bits int containing the two bits encoding a QR Code's error correction level
     * @return ErrorCorrectionLevel representing the encoded error correction level
     */
    static forBits(bits) {
      if (bits < 0 || bits >= _ErrorCorrectionLevel.FOR_BITS.size) {
        throw new IllegalArgumentException();
      }
      return _ErrorCorrectionLevel.FOR_BITS.get(bits);
    }
  };
  ErrorCorrectionLevel.FOR_BITS = /* @__PURE__ */ new Map();
  ErrorCorrectionLevel.FOR_VALUE = /* @__PURE__ */ new Map();
  ErrorCorrectionLevel.L = new ErrorCorrectionLevel(ErrorCorrectionLevelValues.L, "L", 1);
  ErrorCorrectionLevel.M = new ErrorCorrectionLevel(ErrorCorrectionLevelValues.M, "M", 0);
  ErrorCorrectionLevel.Q = new ErrorCorrectionLevel(ErrorCorrectionLevelValues.Q, "Q", 3);
  ErrorCorrectionLevel.H = new ErrorCorrectionLevel(ErrorCorrectionLevelValues.H, "H", 2);

  // node_modules/@zxing/library/es2015/core/qrcode/decoder/FormatInformation.js
  var FormatInformation = class _FormatInformation {
    constructor(formatInfo) {
      this.errorCorrectionLevel = ErrorCorrectionLevel.forBits(formatInfo >> 3 & 3);
      this.dataMask = /*(byte) */
      formatInfo & 7;
    }
    static numBitsDiffering(a, b) {
      return Integer.bitCount(a ^ b);
    }
    /**
     * @param maskedFormatInfo1 format info indicator, with mask still applied
     * @param maskedFormatInfo2 second copy of same info; both are checked at the same time
     *  to establish best match
     * @return information about the format it specifies, or {@code null}
     *  if doesn't seem to match any known pattern
     */
    static decodeFormatInformation(maskedFormatInfo1, maskedFormatInfo2) {
      const formatInfo = _FormatInformation.doDecodeFormatInformation(maskedFormatInfo1, maskedFormatInfo2);
      if (formatInfo !== null) {
        return formatInfo;
      }
      return _FormatInformation.doDecodeFormatInformation(maskedFormatInfo1 ^ _FormatInformation.FORMAT_INFO_MASK_QR, maskedFormatInfo2 ^ _FormatInformation.FORMAT_INFO_MASK_QR);
    }
    static doDecodeFormatInformation(maskedFormatInfo1, maskedFormatInfo2) {
      let bestDifference = Number.MAX_SAFE_INTEGER;
      let bestFormatInfo = 0;
      for (const decodeInfo of _FormatInformation.FORMAT_INFO_DECODE_LOOKUP) {
        const targetInfo = decodeInfo[0];
        if (targetInfo === maskedFormatInfo1 || targetInfo === maskedFormatInfo2) {
          return new _FormatInformation(decodeInfo[1]);
        }
        let bitsDifference = _FormatInformation.numBitsDiffering(maskedFormatInfo1, targetInfo);
        if (bitsDifference < bestDifference) {
          bestFormatInfo = decodeInfo[1];
          bestDifference = bitsDifference;
        }
        if (maskedFormatInfo1 !== maskedFormatInfo2) {
          bitsDifference = _FormatInformation.numBitsDiffering(maskedFormatInfo2, targetInfo);
          if (bitsDifference < bestDifference) {
            bestFormatInfo = decodeInfo[1];
            bestDifference = bitsDifference;
          }
        }
      }
      if (bestDifference <= 3) {
        return new _FormatInformation(bestFormatInfo);
      }
      return null;
    }
    getErrorCorrectionLevel() {
      return this.errorCorrectionLevel;
    }
    getDataMask() {
      return this.dataMask;
    }
    /*@Override*/
    hashCode() {
      return this.errorCorrectionLevel.getBits() << 3 | this.dataMask;
    }
    /*@Override*/
    equals(o) {
      if (!(o instanceof _FormatInformation)) {
        return false;
      }
      const other = o;
      return this.errorCorrectionLevel === other.errorCorrectionLevel && this.dataMask === other.dataMask;
    }
  };
  FormatInformation.FORMAT_INFO_MASK_QR = 21522;
  FormatInformation.FORMAT_INFO_DECODE_LOOKUP = [
    Int32Array.from([21522, 0]),
    Int32Array.from([20773, 1]),
    Int32Array.from([24188, 2]),
    Int32Array.from([23371, 3]),
    Int32Array.from([17913, 4]),
    Int32Array.from([16590, 5]),
    Int32Array.from([20375, 6]),
    Int32Array.from([19104, 7]),
    Int32Array.from([30660, 8]),
    Int32Array.from([29427, 9]),
    Int32Array.from([32170, 10]),
    Int32Array.from([30877, 11]),
    Int32Array.from([26159, 12]),
    Int32Array.from([25368, 13]),
    Int32Array.from([27713, 14]),
    Int32Array.from([26998, 15]),
    Int32Array.from([5769, 16]),
    Int32Array.from([5054, 17]),
    Int32Array.from([7399, 18]),
    Int32Array.from([6608, 19]),
    Int32Array.from([1890, 20]),
    Int32Array.from([597, 21]),
    Int32Array.from([3340, 22]),
    Int32Array.from([2107, 23]),
    Int32Array.from([13663, 24]),
    Int32Array.from([12392, 25]),
    Int32Array.from([16177, 26]),
    Int32Array.from([14854, 27]),
    Int32Array.from([9396, 28]),
    Int32Array.from([8579, 29]),
    Int32Array.from([11994, 30]),
    Int32Array.from([11245, 31])
  ];

  // node_modules/@zxing/library/es2015/core/qrcode/decoder/ECBlocks.js
  var ECBlocks = class {
    constructor(ecCodewordsPerBlock, ...ecBlocks) {
      this.ecCodewordsPerBlock = ecCodewordsPerBlock;
      this.ecBlocks = ecBlocks;
    }
    getECCodewordsPerBlock() {
      return this.ecCodewordsPerBlock;
    }
    getNumBlocks() {
      let total = 0;
      const ecBlocks = this.ecBlocks;
      for (const ecBlock of ecBlocks) {
        total += ecBlock.getCount();
      }
      return total;
    }
    getTotalECCodewords() {
      return this.ecCodewordsPerBlock * this.getNumBlocks();
    }
    getECBlocks() {
      return this.ecBlocks;
    }
  };

  // node_modules/@zxing/library/es2015/core/qrcode/decoder/ECB.js
  var ECB = class {
    constructor(count, dataCodewords) {
      this.count = count;
      this.dataCodewords = dataCodewords;
    }
    getCount() {
      return this.count;
    }
    getDataCodewords() {
      return this.dataCodewords;
    }
  };

  // node_modules/@zxing/library/es2015/core/qrcode/decoder/Version.js
  var Version = class _Version {
    constructor(versionNumber, alignmentPatternCenters, ...ecBlocks) {
      this.versionNumber = versionNumber;
      this.alignmentPatternCenters = alignmentPatternCenters;
      this.ecBlocks = ecBlocks;
      let total = 0;
      const ecCodewords = ecBlocks[0].getECCodewordsPerBlock();
      const ecbArray = ecBlocks[0].getECBlocks();
      for (const ecBlock of ecbArray) {
        total += ecBlock.getCount() * (ecBlock.getDataCodewords() + ecCodewords);
      }
      this.totalCodewords = total;
    }
    getVersionNumber() {
      return this.versionNumber;
    }
    getAlignmentPatternCenters() {
      return this.alignmentPatternCenters;
    }
    getTotalCodewords() {
      return this.totalCodewords;
    }
    getDimensionForVersion() {
      return 17 + 4 * this.versionNumber;
    }
    getECBlocksForLevel(ecLevel) {
      return this.ecBlocks[ecLevel.getValue()];
    }
    /**
     * <p>Deduces version information purely from QR Code dimensions.</p>
     *
     * @param dimension dimension in modules
     * @return Version for a QR Code of that dimension
     * @throws FormatException if dimension is not 1 mod 4
     */
    static getProvisionalVersionForDimension(dimension) {
      if (dimension % 4 !== 1) {
        throw new FormatException();
      }
      try {
        return this.getVersionForNumber((dimension - 17) / 4);
      } catch (ignored) {
        throw new FormatException();
      }
    }
    static getVersionForNumber(versionNumber) {
      if (versionNumber < 1 || versionNumber > 40) {
        throw new IllegalArgumentException();
      }
      return _Version.VERSIONS[versionNumber - 1];
    }
    static decodeVersionInformation(versionBits) {
      let bestDifference = Number.MAX_SAFE_INTEGER;
      let bestVersion = 0;
      for (let i = 0; i < _Version.VERSION_DECODE_INFO.length; i++) {
        const targetVersion = _Version.VERSION_DECODE_INFO[i];
        if (targetVersion === versionBits) {
          return _Version.getVersionForNumber(i + 7);
        }
        const bitsDifference = FormatInformation.numBitsDiffering(versionBits, targetVersion);
        if (bitsDifference < bestDifference) {
          bestVersion = i + 7;
          bestDifference = bitsDifference;
        }
      }
      if (bestDifference <= 3) {
        return _Version.getVersionForNumber(bestVersion);
      }
      return null;
    }
    /**
     * See ISO 18004:2006 Annex E
     */
    buildFunctionPattern() {
      const dimension = this.getDimensionForVersion();
      const bitMatrix = new BitMatrix(dimension);
      bitMatrix.setRegion(0, 0, 9, 9);
      bitMatrix.setRegion(dimension - 8, 0, 8, 9);
      bitMatrix.setRegion(0, dimension - 8, 9, 8);
      const max = this.alignmentPatternCenters.length;
      for (let x = 0; x < max; x++) {
        const i = this.alignmentPatternCenters[x] - 2;
        for (let y = 0; y < max; y++) {
          if (x === 0 && (y === 0 || y === max - 1) || x === max - 1 && y === 0) {
            continue;
          }
          bitMatrix.setRegion(this.alignmentPatternCenters[y] - 2, i, 5, 5);
        }
      }
      bitMatrix.setRegion(6, 9, 1, dimension - 17);
      bitMatrix.setRegion(9, 6, dimension - 17, 1);
      if (this.versionNumber > 6) {
        bitMatrix.setRegion(dimension - 11, 0, 3, 6);
        bitMatrix.setRegion(0, dimension - 11, 6, 3);
      }
      return bitMatrix;
    }
    /*@Override*/
    toString() {
      return "" + this.versionNumber;
    }
  };
  Version.VERSION_DECODE_INFO = Int32Array.from([
    31892,
    34236,
    39577,
    42195,
    48118,
    51042,
    55367,
    58893,
    63784,
    68472,
    70749,
    76311,
    79154,
    84390,
    87683,
    92361,
    96236,
    102084,
    102881,
    110507,
    110734,
    117786,
    119615,
    126325,
    127568,
    133589,
    136944,
    141498,
    145311,
    150283,
    152622,
    158308,
    161089,
    167017
  ]);
  Version.VERSIONS = [
    new Version(1, new Int32Array(0), new ECBlocks(7, new ECB(1, 19)), new ECBlocks(10, new ECB(1, 16)), new ECBlocks(13, new ECB(1, 13)), new ECBlocks(17, new ECB(1, 9))),
    new Version(2, Int32Array.from([6, 18]), new ECBlocks(10, new ECB(1, 34)), new ECBlocks(16, new ECB(1, 28)), new ECBlocks(22, new ECB(1, 22)), new ECBlocks(28, new ECB(1, 16))),
    new Version(3, Int32Array.from([6, 22]), new ECBlocks(15, new ECB(1, 55)), new ECBlocks(26, new ECB(1, 44)), new ECBlocks(18, new ECB(2, 17)), new ECBlocks(22, new ECB(2, 13))),
    new Version(4, Int32Array.from([6, 26]), new ECBlocks(20, new ECB(1, 80)), new ECBlocks(18, new ECB(2, 32)), new ECBlocks(26, new ECB(2, 24)), new ECBlocks(16, new ECB(4, 9))),
    new Version(5, Int32Array.from([6, 30]), new ECBlocks(26, new ECB(1, 108)), new ECBlocks(24, new ECB(2, 43)), new ECBlocks(18, new ECB(2, 15), new ECB(2, 16)), new ECBlocks(22, new ECB(2, 11), new ECB(2, 12))),
    new Version(6, Int32Array.from([6, 34]), new ECBlocks(18, new ECB(2, 68)), new ECBlocks(16, new ECB(4, 27)), new ECBlocks(24, new ECB(4, 19)), new ECBlocks(28, new ECB(4, 15))),
    new Version(7, Int32Array.from([6, 22, 38]), new ECBlocks(20, new ECB(2, 78)), new ECBlocks(18, new ECB(4, 31)), new ECBlocks(18, new ECB(2, 14), new ECB(4, 15)), new ECBlocks(26, new ECB(4, 13), new ECB(1, 14))),
    new Version(8, Int32Array.from([6, 24, 42]), new ECBlocks(24, new ECB(2, 97)), new ECBlocks(22, new ECB(2, 38), new ECB(2, 39)), new ECBlocks(22, new ECB(4, 18), new ECB(2, 19)), new ECBlocks(26, new ECB(4, 14), new ECB(2, 15))),
    new Version(9, Int32Array.from([6, 26, 46]), new ECBlocks(30, new ECB(2, 116)), new ECBlocks(22, new ECB(3, 36), new ECB(2, 37)), new ECBlocks(20, new ECB(4, 16), new ECB(4, 17)), new ECBlocks(24, new ECB(4, 12), new ECB(4, 13))),
    new Version(10, Int32Array.from([6, 28, 50]), new ECBlocks(18, new ECB(2, 68), new ECB(2, 69)), new ECBlocks(26, new ECB(4, 43), new ECB(1, 44)), new ECBlocks(24, new ECB(6, 19), new ECB(2, 20)), new ECBlocks(28, new ECB(6, 15), new ECB(2, 16))),
    new Version(11, Int32Array.from([6, 30, 54]), new ECBlocks(20, new ECB(4, 81)), new ECBlocks(30, new ECB(1, 50), new ECB(4, 51)), new ECBlocks(28, new ECB(4, 22), new ECB(4, 23)), new ECBlocks(24, new ECB(3, 12), new ECB(8, 13))),
    new Version(12, Int32Array.from([6, 32, 58]), new ECBlocks(24, new ECB(2, 92), new ECB(2, 93)), new ECBlocks(22, new ECB(6, 36), new ECB(2, 37)), new ECBlocks(26, new ECB(4, 20), new ECB(6, 21)), new ECBlocks(28, new ECB(7, 14), new ECB(4, 15))),
    new Version(13, Int32Array.from([6, 34, 62]), new ECBlocks(26, new ECB(4, 107)), new ECBlocks(22, new ECB(8, 37), new ECB(1, 38)), new ECBlocks(24, new ECB(8, 20), new ECB(4, 21)), new ECBlocks(22, new ECB(12, 11), new ECB(4, 12))),
    new Version(14, Int32Array.from([6, 26, 46, 66]), new ECBlocks(30, new ECB(3, 115), new ECB(1, 116)), new ECBlocks(24, new ECB(4, 40), new ECB(5, 41)), new ECBlocks(20, new ECB(11, 16), new ECB(5, 17)), new ECBlocks(24, new ECB(11, 12), new ECB(5, 13))),
    new Version(15, Int32Array.from([6, 26, 48, 70]), new ECBlocks(22, new ECB(5, 87), new ECB(1, 88)), new ECBlocks(24, new ECB(5, 41), new ECB(5, 42)), new ECBlocks(30, new ECB(5, 24), new ECB(7, 25)), new ECBlocks(24, new ECB(11, 12), new ECB(7, 13))),
    new Version(16, Int32Array.from([6, 26, 50, 74]), new ECBlocks(24, new ECB(5, 98), new ECB(1, 99)), new ECBlocks(28, new ECB(7, 45), new ECB(3, 46)), new ECBlocks(24, new ECB(15, 19), new ECB(2, 20)), new ECBlocks(30, new ECB(3, 15), new ECB(13, 16))),
    new Version(17, Int32Array.from([6, 30, 54, 78]), new ECBlocks(28, new ECB(1, 107), new ECB(5, 108)), new ECBlocks(28, new ECB(10, 46), new ECB(1, 47)), new ECBlocks(28, new ECB(1, 22), new ECB(15, 23)), new ECBlocks(28, new ECB(2, 14), new ECB(17, 15))),
    new Version(18, Int32Array.from([6, 30, 56, 82]), new ECBlocks(30, new ECB(5, 120), new ECB(1, 121)), new ECBlocks(26, new ECB(9, 43), new ECB(4, 44)), new ECBlocks(28, new ECB(17, 22), new ECB(1, 23)), new ECBlocks(28, new ECB(2, 14), new ECB(19, 15))),
    new Version(19, Int32Array.from([6, 30, 58, 86]), new ECBlocks(28, new ECB(3, 113), new ECB(4, 114)), new ECBlocks(26, new ECB(3, 44), new ECB(11, 45)), new ECBlocks(26, new ECB(17, 21), new ECB(4, 22)), new ECBlocks(26, new ECB(9, 13), new ECB(16, 14))),
    new Version(20, Int32Array.from([6, 34, 62, 90]), new ECBlocks(28, new ECB(3, 107), new ECB(5, 108)), new ECBlocks(26, new ECB(3, 41), new ECB(13, 42)), new ECBlocks(30, new ECB(15, 24), new ECB(5, 25)), new ECBlocks(28, new ECB(15, 15), new ECB(10, 16))),
    new Version(21, Int32Array.from([6, 28, 50, 72, 94]), new ECBlocks(28, new ECB(4, 116), new ECB(4, 117)), new ECBlocks(26, new ECB(17, 42)), new ECBlocks(28, new ECB(17, 22), new ECB(6, 23)), new ECBlocks(30, new ECB(19, 16), new ECB(6, 17))),
    new Version(22, Int32Array.from([6, 26, 50, 74, 98]), new ECBlocks(28, new ECB(2, 111), new ECB(7, 112)), new ECBlocks(28, new ECB(17, 46)), new ECBlocks(30, new ECB(7, 24), new ECB(16, 25)), new ECBlocks(24, new ECB(34, 13))),
    new Version(23, Int32Array.from([6, 30, 54, 78, 102]), new ECBlocks(30, new ECB(4, 121), new ECB(5, 122)), new ECBlocks(28, new ECB(4, 47), new ECB(14, 48)), new ECBlocks(30, new ECB(11, 24), new ECB(14, 25)), new ECBlocks(30, new ECB(16, 15), new ECB(14, 16))),
    new Version(24, Int32Array.from([6, 28, 54, 80, 106]), new ECBlocks(30, new ECB(6, 117), new ECB(4, 118)), new ECBlocks(28, new ECB(6, 45), new ECB(14, 46)), new ECBlocks(30, new ECB(11, 24), new ECB(16, 25)), new ECBlocks(30, new ECB(30, 16), new ECB(2, 17))),
    new Version(25, Int32Array.from([6, 32, 58, 84, 110]), new ECBlocks(26, new ECB(8, 106), new ECB(4, 107)), new ECBlocks(28, new ECB(8, 47), new ECB(13, 48)), new ECBlocks(30, new ECB(7, 24), new ECB(22, 25)), new ECBlocks(30, new ECB(22, 15), new ECB(13, 16))),
    new Version(26, Int32Array.from([6, 30, 58, 86, 114]), new ECBlocks(28, new ECB(10, 114), new ECB(2, 115)), new ECBlocks(28, new ECB(19, 46), new ECB(4, 47)), new ECBlocks(28, new ECB(28, 22), new ECB(6, 23)), new ECBlocks(30, new ECB(33, 16), new ECB(4, 17))),
    new Version(27, Int32Array.from([6, 34, 62, 90, 118]), new ECBlocks(30, new ECB(8, 122), new ECB(4, 123)), new ECBlocks(28, new ECB(22, 45), new ECB(3, 46)), new ECBlocks(30, new ECB(8, 23), new ECB(26, 24)), new ECBlocks(30, new ECB(12, 15), new ECB(28, 16))),
    new Version(28, Int32Array.from([6, 26, 50, 74, 98, 122]), new ECBlocks(30, new ECB(3, 117), new ECB(10, 118)), new ECBlocks(28, new ECB(3, 45), new ECB(23, 46)), new ECBlocks(30, new ECB(4, 24), new ECB(31, 25)), new ECBlocks(30, new ECB(11, 15), new ECB(31, 16))),
    new Version(29, Int32Array.from([6, 30, 54, 78, 102, 126]), new ECBlocks(30, new ECB(7, 116), new ECB(7, 117)), new ECBlocks(28, new ECB(21, 45), new ECB(7, 46)), new ECBlocks(30, new ECB(1, 23), new ECB(37, 24)), new ECBlocks(30, new ECB(19, 15), new ECB(26, 16))),
    new Version(30, Int32Array.from([6, 26, 52, 78, 104, 130]), new ECBlocks(30, new ECB(5, 115), new ECB(10, 116)), new ECBlocks(28, new ECB(19, 47), new ECB(10, 48)), new ECBlocks(30, new ECB(15, 24), new ECB(25, 25)), new ECBlocks(30, new ECB(23, 15), new ECB(25, 16))),
    new Version(31, Int32Array.from([6, 30, 56, 82, 108, 134]), new ECBlocks(30, new ECB(13, 115), new ECB(3, 116)), new ECBlocks(28, new ECB(2, 46), new ECB(29, 47)), new ECBlocks(30, new ECB(42, 24), new ECB(1, 25)), new ECBlocks(30, new ECB(23, 15), new ECB(28, 16))),
    new Version(32, Int32Array.from([6, 34, 60, 86, 112, 138]), new ECBlocks(30, new ECB(17, 115)), new ECBlocks(28, new ECB(10, 46), new ECB(23, 47)), new ECBlocks(30, new ECB(10, 24), new ECB(35, 25)), new ECBlocks(30, new ECB(19, 15), new ECB(35, 16))),
    new Version(33, Int32Array.from([6, 30, 58, 86, 114, 142]), new ECBlocks(30, new ECB(17, 115), new ECB(1, 116)), new ECBlocks(28, new ECB(14, 46), new ECB(21, 47)), new ECBlocks(30, new ECB(29, 24), new ECB(19, 25)), new ECBlocks(30, new ECB(11, 15), new ECB(46, 16))),
    new Version(34, Int32Array.from([6, 34, 62, 90, 118, 146]), new ECBlocks(30, new ECB(13, 115), new ECB(6, 116)), new ECBlocks(28, new ECB(14, 46), new ECB(23, 47)), new ECBlocks(30, new ECB(44, 24), new ECB(7, 25)), new ECBlocks(30, new ECB(59, 16), new ECB(1, 17))),
    new Version(35, Int32Array.from([6, 30, 54, 78, 102, 126, 150]), new ECBlocks(30, new ECB(12, 121), new ECB(7, 122)), new ECBlocks(28, new ECB(12, 47), new ECB(26, 48)), new ECBlocks(30, new ECB(39, 24), new ECB(14, 25)), new ECBlocks(30, new ECB(22, 15), new ECB(41, 16))),
    new Version(36, Int32Array.from([6, 24, 50, 76, 102, 128, 154]), new ECBlocks(30, new ECB(6, 121), new ECB(14, 122)), new ECBlocks(28, new ECB(6, 47), new ECB(34, 48)), new ECBlocks(30, new ECB(46, 24), new ECB(10, 25)), new ECBlocks(30, new ECB(2, 15), new ECB(64, 16))),
    new Version(37, Int32Array.from([6, 28, 54, 80, 106, 132, 158]), new ECBlocks(30, new ECB(17, 122), new ECB(4, 123)), new ECBlocks(28, new ECB(29, 46), new ECB(14, 47)), new ECBlocks(30, new ECB(49, 24), new ECB(10, 25)), new ECBlocks(30, new ECB(24, 15), new ECB(46, 16))),
    new Version(38, Int32Array.from([6, 32, 58, 84, 110, 136, 162]), new ECBlocks(30, new ECB(4, 122), new ECB(18, 123)), new ECBlocks(28, new ECB(13, 46), new ECB(32, 47)), new ECBlocks(30, new ECB(48, 24), new ECB(14, 25)), new ECBlocks(30, new ECB(42, 15), new ECB(32, 16))),
    new Version(39, Int32Array.from([6, 26, 54, 82, 110, 138, 166]), new ECBlocks(30, new ECB(20, 117), new ECB(4, 118)), new ECBlocks(28, new ECB(40, 47), new ECB(7, 48)), new ECBlocks(30, new ECB(43, 24), new ECB(22, 25)), new ECBlocks(30, new ECB(10, 15), new ECB(67, 16))),
    new Version(40, Int32Array.from([6, 30, 58, 86, 114, 142, 170]), new ECBlocks(30, new ECB(19, 118), new ECB(6, 119)), new ECBlocks(28, new ECB(18, 47), new ECB(31, 48)), new ECBlocks(30, new ECB(34, 24), new ECB(34, 25)), new ECBlocks(30, new ECB(20, 15), new ECB(61, 16)))
  ];

  // node_modules/@zxing/library/es2015/core/qrcode/decoder/DataMask.js
  var DataMaskValues;
  (function(DataMaskValues2) {
    DataMaskValues2[DataMaskValues2["DATA_MASK_000"] = 0] = "DATA_MASK_000";
    DataMaskValues2[DataMaskValues2["DATA_MASK_001"] = 1] = "DATA_MASK_001";
    DataMaskValues2[DataMaskValues2["DATA_MASK_010"] = 2] = "DATA_MASK_010";
    DataMaskValues2[DataMaskValues2["DATA_MASK_011"] = 3] = "DATA_MASK_011";
    DataMaskValues2[DataMaskValues2["DATA_MASK_100"] = 4] = "DATA_MASK_100";
    DataMaskValues2[DataMaskValues2["DATA_MASK_101"] = 5] = "DATA_MASK_101";
    DataMaskValues2[DataMaskValues2["DATA_MASK_110"] = 6] = "DATA_MASK_110";
    DataMaskValues2[DataMaskValues2["DATA_MASK_111"] = 7] = "DATA_MASK_111";
  })(DataMaskValues || (DataMaskValues = {}));
  var DataMask = class {
    // See ISO 18004:2006 6.8.1
    constructor(value, isMasked) {
      this.value = value;
      this.isMasked = isMasked;
    }
    // End of enum constants.
    /**
     * <p>Implementations of this method reverse the data masking process applied to a QR Code and
     * make its bits ready to read.</p>
     *
     * @param bits representation of QR Code bits
     * @param dimension dimension of QR Code, represented by bits, being unmasked
     */
    unmaskBitMatrix(bits, dimension) {
      for (let i = 0; i < dimension; i++) {
        for (let j = 0; j < dimension; j++) {
          if (this.isMasked(i, j)) {
            bits.flip(j, i);
          }
        }
      }
    }
  };
  DataMask.values = /* @__PURE__ */ new Map([
    /**
     * 000: mask bits for which (x + y) mod 2 == 0
     */
    [DataMaskValues.DATA_MASK_000, new DataMask(DataMaskValues.DATA_MASK_000, (i, j) => {
      return (i + j & 1) === 0;
    })],
    /**
     * 001: mask bits for which x mod 2 == 0
     */
    [DataMaskValues.DATA_MASK_001, new DataMask(DataMaskValues.DATA_MASK_001, (i, j) => {
      return (i & 1) === 0;
    })],
    /**
     * 010: mask bits for which y mod 3 == 0
     */
    [DataMaskValues.DATA_MASK_010, new DataMask(DataMaskValues.DATA_MASK_010, (i, j) => {
      return j % 3 === 0;
    })],
    /**
     * 011: mask bits for which (x + y) mod 3 == 0
     */
    [DataMaskValues.DATA_MASK_011, new DataMask(DataMaskValues.DATA_MASK_011, (i, j) => {
      return (i + j) % 3 === 0;
    })],
    /**
     * 100: mask bits for which (x/2 + y/3) mod 2 == 0
     */
    [DataMaskValues.DATA_MASK_100, new DataMask(DataMaskValues.DATA_MASK_100, (i, j) => {
      return (Math.floor(i / 2) + Math.floor(j / 3) & 1) === 0;
    })],
    /**
     * 101: mask bits for which xy mod 2 + xy mod 3 == 0
     * equivalently, such that xy mod 6 == 0
     */
    [DataMaskValues.DATA_MASK_101, new DataMask(DataMaskValues.DATA_MASK_101, (i, j) => {
      return i * j % 6 === 0;
    })],
    /**
     * 110: mask bits for which (xy mod 2 + xy mod 3) mod 2 == 0
     * equivalently, such that xy mod 6 < 3
     */
    [DataMaskValues.DATA_MASK_110, new DataMask(DataMaskValues.DATA_MASK_110, (i, j) => {
      return i * j % 6 < 3;
    })],
    /**
     * 111: mask bits for which ((x+y)mod 2 + xy mod 3) mod 2 == 0
     * equivalently, such that (x + y + xy mod 3) mod 2 == 0
     */
    [DataMaskValues.DATA_MASK_111, new DataMask(DataMaskValues.DATA_MASK_111, (i, j) => {
      return (i + j + i * j % 3 & 1) === 0;
    })]
  ]);

  // node_modules/@zxing/library/es2015/core/qrcode/decoder/BitMatrixParser.js
  var BitMatrixParser = class {
    /**
     * @param bitMatrix {@link BitMatrix} to parse
     * @throws FormatException if dimension is not >= 21 and 1 mod 4
     */
    constructor(bitMatrix) {
      const dimension = bitMatrix.getHeight();
      if (dimension < 21 || (dimension & 3) !== 1) {
        throw new FormatException();
      }
      this.bitMatrix = bitMatrix;
    }
    /**
     * <p>Reads format information from one of its two locations within the QR Code.</p>
     *
     * @return {@link FormatInformation} encapsulating the QR Code's format info
     * @throws FormatException if both format information locations cannot be parsed as
     * the valid encoding of format information
     */
    readFormatInformation() {
      if (this.parsedFormatInfo !== null && this.parsedFormatInfo !== void 0) {
        return this.parsedFormatInfo;
      }
      let formatInfoBits1 = 0;
      for (let i = 0; i < 6; i++) {
        formatInfoBits1 = this.copyBit(i, 8, formatInfoBits1);
      }
      formatInfoBits1 = this.copyBit(7, 8, formatInfoBits1);
      formatInfoBits1 = this.copyBit(8, 8, formatInfoBits1);
      formatInfoBits1 = this.copyBit(8, 7, formatInfoBits1);
      for (let j = 5; j >= 0; j--) {
        formatInfoBits1 = this.copyBit(8, j, formatInfoBits1);
      }
      const dimension = this.bitMatrix.getHeight();
      let formatInfoBits2 = 0;
      const jMin = dimension - 7;
      for (let j = dimension - 1; j >= jMin; j--) {
        formatInfoBits2 = this.copyBit(8, j, formatInfoBits2);
      }
      for (let i = dimension - 8; i < dimension; i++) {
        formatInfoBits2 = this.copyBit(i, 8, formatInfoBits2);
      }
      this.parsedFormatInfo = FormatInformation.decodeFormatInformation(formatInfoBits1, formatInfoBits2);
      if (this.parsedFormatInfo !== null) {
        return this.parsedFormatInfo;
      }
      throw new FormatException();
    }
    /**
     * <p>Reads version information from one of its two locations within the QR Code.</p>
     *
     * @return {@link Version} encapsulating the QR Code's version
     * @throws FormatException if both version information locations cannot be parsed as
     * the valid encoding of version information
     */
    readVersion() {
      if (this.parsedVersion !== null && this.parsedVersion !== void 0) {
        return this.parsedVersion;
      }
      const dimension = this.bitMatrix.getHeight();
      const provisionalVersion = Math.floor((dimension - 17) / 4);
      if (provisionalVersion <= 6) {
        return Version.getVersionForNumber(provisionalVersion);
      }
      let versionBits = 0;
      const ijMin = dimension - 11;
      for (let j = 5; j >= 0; j--) {
        for (let i = dimension - 9; i >= ijMin; i--) {
          versionBits = this.copyBit(i, j, versionBits);
        }
      }
      let theParsedVersion = Version.decodeVersionInformation(versionBits);
      if (theParsedVersion !== null && theParsedVersion.getDimensionForVersion() === dimension) {
        this.parsedVersion = theParsedVersion;
        return theParsedVersion;
      }
      versionBits = 0;
      for (let i = 5; i >= 0; i--) {
        for (let j = dimension - 9; j >= ijMin; j--) {
          versionBits = this.copyBit(i, j, versionBits);
        }
      }
      theParsedVersion = Version.decodeVersionInformation(versionBits);
      if (theParsedVersion !== null && theParsedVersion.getDimensionForVersion() === dimension) {
        this.parsedVersion = theParsedVersion;
        return theParsedVersion;
      }
      throw new FormatException();
    }
    copyBit(i, j, versionBits) {
      const bit = this.isMirror ? this.bitMatrix.get(j, i) : this.bitMatrix.get(i, j);
      return bit ? versionBits << 1 | 1 : versionBits << 1;
    }
    /**
     * <p>Reads the bits in the {@link BitMatrix} representing the finder pattern in the
     * correct order in order to reconstruct the codewords bytes contained within the
     * QR Code.</p>
     *
     * @return bytes encoded within the QR Code
     * @throws FormatException if the exact number of bytes expected is not read
     */
    readCodewords() {
      const formatInfo = this.readFormatInformation();
      const version = this.readVersion();
      const dataMask = DataMask.values.get(formatInfo.getDataMask());
      const dimension = this.bitMatrix.getHeight();
      dataMask.unmaskBitMatrix(this.bitMatrix, dimension);
      const functionPattern = version.buildFunctionPattern();
      let readingUp = true;
      const result = new Uint8Array(version.getTotalCodewords());
      let resultOffset = 0;
      let currentByte = 0;
      let bitsRead = 0;
      for (let j = dimension - 1; j > 0; j -= 2) {
        if (j === 6) {
          j--;
        }
        for (let count = 0; count < dimension; count++) {
          const i = readingUp ? dimension - 1 - count : count;
          for (let col = 0; col < 2; col++) {
            if (!functionPattern.get(j - col, i)) {
              bitsRead++;
              currentByte <<= 1;
              if (this.bitMatrix.get(j - col, i)) {
                currentByte |= 1;
              }
              if (bitsRead === 8) {
                result[resultOffset++] = /*(byte) */
                currentByte;
                bitsRead = 0;
                currentByte = 0;
              }
            }
          }
        }
        readingUp = !readingUp;
      }
      if (resultOffset !== version.getTotalCodewords()) {
        throw new FormatException();
      }
      return result;
    }
    /**
     * Revert the mask removal done while reading the code words. The bit matrix should revert to its original state.
     */
    remask() {
      if (this.parsedFormatInfo === null) {
        return;
      }
      const dataMask = DataMask.values.get(this.parsedFormatInfo.getDataMask());
      const dimension = this.bitMatrix.getHeight();
      dataMask.unmaskBitMatrix(this.bitMatrix, dimension);
    }
    /**
     * Prepare the parser for a mirrored operation.
     * This flag has effect only on the {@link #readFormatInformation()} and the
     * {@link #readVersion()}. Before proceeding with {@link #readCodewords()} the
     * {@link #mirror()} method should be called.
     *
     * @param mirror Whether to read version and format information mirrored.
     */
    setMirror(isMirror) {
      this.parsedVersion = null;
      this.parsedFormatInfo = null;
      this.isMirror = isMirror;
    }
    /** Mirror the bit matrix in order to attempt a second reading. */
    mirror() {
      const bitMatrix = this.bitMatrix;
      for (let x = 0, width = bitMatrix.getWidth(); x < width; x++) {
        for (let y = x + 1, height = bitMatrix.getHeight(); y < height; y++) {
          if (bitMatrix.get(x, y) !== bitMatrix.get(y, x)) {
            bitMatrix.flip(y, x);
            bitMatrix.flip(x, y);
          }
        }
      }
    }
  };

  // node_modules/@zxing/library/es2015/core/qrcode/decoder/DataBlock.js
  var DataBlock = class _DataBlock {
    constructor(numDataCodewords, codewords) {
      this.numDataCodewords = numDataCodewords;
      this.codewords = codewords;
    }
    /**
     * <p>When QR Codes use multiple data blocks, they are actually interleaved.
     * That is, the first byte of data block 1 to n is written, then the second bytes, and so on. This
     * method will separate the data into original blocks.</p>
     *
     * @param rawCodewords bytes as read directly from the QR Code
     * @param version version of the QR Code
     * @param ecLevel error-correction level of the QR Code
     * @return DataBlocks containing original bytes, "de-interleaved" from representation in the
     *         QR Code
     */
    static getDataBlocks(rawCodewords, version, ecLevel) {
      if (rawCodewords.length !== version.getTotalCodewords()) {
        throw new IllegalArgumentException();
      }
      const ecBlocks = version.getECBlocksForLevel(ecLevel);
      let totalBlocks = 0;
      const ecBlockArray = ecBlocks.getECBlocks();
      for (const ecBlock of ecBlockArray) {
        totalBlocks += ecBlock.getCount();
      }
      const result = new Array(totalBlocks);
      let numResultBlocks = 0;
      for (const ecBlock of ecBlockArray) {
        for (let i = 0; i < ecBlock.getCount(); i++) {
          const numDataCodewords = ecBlock.getDataCodewords();
          const numBlockCodewords = ecBlocks.getECCodewordsPerBlock() + numDataCodewords;
          result[numResultBlocks++] = new _DataBlock(numDataCodewords, new Uint8Array(numBlockCodewords));
        }
      }
      const shorterBlocksTotalCodewords = result[0].codewords.length;
      let longerBlocksStartAt = result.length - 1;
      while (longerBlocksStartAt >= 0) {
        const numCodewords = result[longerBlocksStartAt].codewords.length;
        if (numCodewords === shorterBlocksTotalCodewords) {
          break;
        }
        longerBlocksStartAt--;
      }
      longerBlocksStartAt++;
      const shorterBlocksNumDataCodewords = shorterBlocksTotalCodewords - ecBlocks.getECCodewordsPerBlock();
      let rawCodewordsOffset = 0;
      for (let i = 0; i < shorterBlocksNumDataCodewords; i++) {
        for (let j = 0; j < numResultBlocks; j++) {
          result[j].codewords[i] = rawCodewords[rawCodewordsOffset++];
        }
      }
      for (let j = longerBlocksStartAt; j < numResultBlocks; j++) {
        result[j].codewords[shorterBlocksNumDataCodewords] = rawCodewords[rawCodewordsOffset++];
      }
      const max = result[0].codewords.length;
      for (let i = shorterBlocksNumDataCodewords; i < max; i++) {
        for (let j = 0; j < numResultBlocks; j++) {
          const iOffset = j < longerBlocksStartAt ? i : i + 1;
          result[j].codewords[iOffset] = rawCodewords[rawCodewordsOffset++];
        }
      }
      return result;
    }
    getNumDataCodewords() {
      return this.numDataCodewords;
    }
    getCodewords() {
      return this.codewords;
    }
  };

  // node_modules/@zxing/library/es2015/core/common/BitSource.js
  var BitSource = class {
    /**
     * @param bytes bytes from which this will read bits. Bits will be read from the first byte first.
     * Bits are read within a byte from most-significant to least-significant bit.
     */
    constructor(bytes) {
      this.bytes = bytes;
      this.byteOffset = 0;
      this.bitOffset = 0;
    }
    /**
     * @return index of next bit in current byte which would be read by the next call to {@link #readBits(int)}.
     */
    getBitOffset() {
      return this.bitOffset;
    }
    /**
     * @return index of next byte in input byte array which would be read by the next call to {@link #readBits(int)}.
     */
    getByteOffset() {
      return this.byteOffset;
    }
    /**
     * @param numBits number of bits to read
     * @return int representing the bits read. The bits will appear as the least-significant
     *         bits of the int
     * @throws IllegalArgumentException if numBits isn't in [1,32] or more than is available
     */
    readBits(numBits) {
      if (numBits < 1 || numBits > 32 || numBits > this.available()) {
        throw new IllegalArgumentException("" + numBits);
      }
      let result = 0;
      let bitOffset = this.bitOffset;
      let byteOffset = this.byteOffset;
      const bytes = this.bytes;
      if (bitOffset > 0) {
        const bitsLeft = 8 - bitOffset;
        const toRead = numBits < bitsLeft ? numBits : bitsLeft;
        const bitsToNotRead = bitsLeft - toRead;
        const mask = 255 >> 8 - toRead << bitsToNotRead;
        result = (bytes[byteOffset] & mask) >> bitsToNotRead;
        numBits -= toRead;
        bitOffset += toRead;
        if (bitOffset === 8) {
          bitOffset = 0;
          byteOffset++;
        }
      }
      if (numBits > 0) {
        while (numBits >= 8) {
          result = result << 8 | bytes[byteOffset] & 255;
          byteOffset++;
          numBits -= 8;
        }
        if (numBits > 0) {
          const bitsToNotRead = 8 - numBits;
          const mask = 255 >> bitsToNotRead << bitsToNotRead;
          result = result << numBits | (bytes[byteOffset] & mask) >> bitsToNotRead;
          bitOffset += numBits;
        }
      }
      this.bitOffset = bitOffset;
      this.byteOffset = byteOffset;
      return result;
    }
    /**
     * @return number of bits that can be read successfully
     */
    available() {
      return 8 * (this.bytes.length - this.byteOffset) - this.bitOffset;
    }
  };

  // node_modules/@zxing/library/es2015/core/common/DecoderResult.js
  var DecoderResult = class {
    // public constructor(rawBytes: Uint8Array,
    //                      text: string,
    //                      List<Uint8Array> byteSegments,
    //                      String ecLevel) {
    //   this(rawBytes, text, byteSegments, ecLevel, -1, -1)
    // }
    constructor(rawBytes, text, byteSegments, ecLevel, structuredAppendSequenceNumber = -1, structuredAppendParity = -1) {
      this.rawBytes = rawBytes;
      this.text = text;
      this.byteSegments = byteSegments;
      this.ecLevel = ecLevel;
      this.structuredAppendSequenceNumber = structuredAppendSequenceNumber;
      this.structuredAppendParity = structuredAppendParity;
      this.numBits = rawBytes === void 0 || rawBytes === null ? 0 : 8 * rawBytes.length;
    }
    /**
     * @return raw bytes representing the result, or {@code null} if not applicable
     */
    getRawBytes() {
      return this.rawBytes;
    }
    /**
     * @return how many bits of {@link #getRawBytes()} are valid; typically 8 times its length
     * @since 3.3.0
     */
    getNumBits() {
      return this.numBits;
    }
    /**
     * @param numBits overrides the number of bits that are valid in {@link #getRawBytes()}
     * @since 3.3.0
     */
    setNumBits(numBits) {
      this.numBits = numBits;
    }
    /**
     * @return text representation of the result
     */
    getText() {
      return this.text;
    }
    /**
     * @return list of byte segments in the result, or {@code null} if not applicable
     */
    getByteSegments() {
      return this.byteSegments;
    }
    /**
     * @return name of error correction level used, or {@code null} if not applicable
     */
    getECLevel() {
      return this.ecLevel;
    }
    /**
     * @return number of errors corrected, or {@code null} if not applicable
     */
    getErrorsCorrected() {
      return this.errorsCorrected;
    }
    setErrorsCorrected(errorsCorrected) {
      this.errorsCorrected = errorsCorrected;
    }
    /**
     * @return number of erasures corrected, or {@code null} if not applicable
     */
    getErasures() {
      return this.erasures;
    }
    setErasures(erasures) {
      this.erasures = erasures;
    }
    /**
     * @return arbitrary additional metadata
     */
    getOther() {
      return this.other;
    }
    setOther(other) {
      this.other = other;
    }
    hasStructuredAppend() {
      return this.structuredAppendParity >= 0 && this.structuredAppendSequenceNumber >= 0;
    }
    getStructuredAppendParity() {
      return this.structuredAppendParity;
    }
    getStructuredAppendSequenceNumber() {
      return this.structuredAppendSequenceNumber;
    }
  };

  // node_modules/@zxing/library/es2015/core/qrcode/decoder/Mode.js
  var ModeValues;
  (function(ModeValues2) {
    ModeValues2[ModeValues2["TERMINATOR"] = 0] = "TERMINATOR";
    ModeValues2[ModeValues2["NUMERIC"] = 1] = "NUMERIC";
    ModeValues2[ModeValues2["ALPHANUMERIC"] = 2] = "ALPHANUMERIC";
    ModeValues2[ModeValues2["STRUCTURED_APPEND"] = 3] = "STRUCTURED_APPEND";
    ModeValues2[ModeValues2["BYTE"] = 4] = "BYTE";
    ModeValues2[ModeValues2["ECI"] = 5] = "ECI";
    ModeValues2[ModeValues2["KANJI"] = 6] = "KANJI";
    ModeValues2[ModeValues2["FNC1_FIRST_POSITION"] = 7] = "FNC1_FIRST_POSITION";
    ModeValues2[ModeValues2["FNC1_SECOND_POSITION"] = 8] = "FNC1_SECOND_POSITION";
    ModeValues2[ModeValues2["HANZI"] = 9] = "HANZI";
  })(ModeValues || (ModeValues = {}));
  var Mode = class _Mode {
    constructor(value, stringValue, characterCountBitsForVersions, bits) {
      this.value = value;
      this.stringValue = stringValue;
      this.characterCountBitsForVersions = characterCountBitsForVersions;
      this.bits = bits;
      _Mode.FOR_BITS.set(bits, this);
      _Mode.FOR_VALUE.set(value, this);
    }
    /**
     * @param bits four bits encoding a QR Code data mode
     * @return Mode encoded by these bits
     * @throws IllegalArgumentException if bits do not correspond to a known mode
     */
    static forBits(bits) {
      const mode = _Mode.FOR_BITS.get(bits);
      if (void 0 === mode) {
        throw new IllegalArgumentException();
      }
      return mode;
    }
    /**
     * @param version version in question
     * @return number of bits used, in this QR Code symbol {@link Version}, to encode the
     *         count of characters that will follow encoded in this Mode
     */
    getCharacterCountBits(version) {
      const versionNumber = version.getVersionNumber();
      let offset;
      if (versionNumber <= 9) {
        offset = 0;
      } else if (versionNumber <= 26) {
        offset = 1;
      } else {
        offset = 2;
      }
      return this.characterCountBitsForVersions[offset];
    }
    getValue() {
      return this.value;
    }
    getBits() {
      return this.bits;
    }
    equals(o) {
      if (!(o instanceof _Mode)) {
        return false;
      }
      const other = o;
      return this.value === other.value;
    }
    toString() {
      return this.stringValue;
    }
  };
  Mode.FOR_BITS = /* @__PURE__ */ new Map();
  Mode.FOR_VALUE = /* @__PURE__ */ new Map();
  Mode.TERMINATOR = new Mode(ModeValues.TERMINATOR, "TERMINATOR", Int32Array.from([0, 0, 0]), 0);
  Mode.NUMERIC = new Mode(ModeValues.NUMERIC, "NUMERIC", Int32Array.from([10, 12, 14]), 1);
  Mode.ALPHANUMERIC = new Mode(ModeValues.ALPHANUMERIC, "ALPHANUMERIC", Int32Array.from([9, 11, 13]), 2);
  Mode.STRUCTURED_APPEND = new Mode(ModeValues.STRUCTURED_APPEND, "STRUCTURED_APPEND", Int32Array.from([0, 0, 0]), 3);
  Mode.BYTE = new Mode(ModeValues.BYTE, "BYTE", Int32Array.from([8, 16, 16]), 4);
  Mode.ECI = new Mode(ModeValues.ECI, "ECI", Int32Array.from([0, 0, 0]), 7);
  Mode.KANJI = new Mode(ModeValues.KANJI, "KANJI", Int32Array.from([8, 10, 12]), 8);
  Mode.FNC1_FIRST_POSITION = new Mode(ModeValues.FNC1_FIRST_POSITION, "FNC1_FIRST_POSITION", Int32Array.from([0, 0, 0]), 5);
  Mode.FNC1_SECOND_POSITION = new Mode(ModeValues.FNC1_SECOND_POSITION, "FNC1_SECOND_POSITION", Int32Array.from([0, 0, 0]), 9);
  Mode.HANZI = new Mode(ModeValues.HANZI, "HANZI", Int32Array.from([8, 10, 12]), 13);

  // node_modules/@zxing/library/es2015/core/qrcode/decoder/DecodedBitStreamParser.js
  var DecodedBitStreamParser = class _DecodedBitStreamParser {
    static decode(bytes, version, ecLevel, hints) {
      const bits = new BitSource(bytes);
      let result = new StringBuilder();
      const byteSegments = new Array();
      let symbolSequence = -1;
      let parityData = -1;
      try {
        let currentCharacterSetECI = null;
        let fc1InEffect = false;
        let mode;
        do {
          if (bits.available() < 4) {
            mode = Mode.TERMINATOR;
          } else {
            const modeBits = bits.readBits(4);
            mode = Mode.forBits(modeBits);
          }
          switch (mode) {
            case Mode.TERMINATOR:
              break;
            case Mode.FNC1_FIRST_POSITION:
            case Mode.FNC1_SECOND_POSITION:
              fc1InEffect = true;
              break;
            case Mode.STRUCTURED_APPEND:
              if (bits.available() < 16) {
                throw new FormatException();
              }
              symbolSequence = bits.readBits(8);
              parityData = bits.readBits(8);
              break;
            case Mode.ECI:
              const value = _DecodedBitStreamParser.parseECIValue(bits);
              currentCharacterSetECI = CharacterSetECI.getCharacterSetECIByValue(value);
              if (currentCharacterSetECI === null) {
                throw new FormatException();
              }
              break;
            case Mode.HANZI:
              const subset = bits.readBits(4);
              const countHanzi = bits.readBits(mode.getCharacterCountBits(version));
              if (subset === _DecodedBitStreamParser.GB2312_SUBSET) {
                _DecodedBitStreamParser.decodeHanziSegment(bits, result, countHanzi);
              }
              break;
            default:
              const count = bits.readBits(mode.getCharacterCountBits(version));
              switch (mode) {
                case Mode.NUMERIC:
                  _DecodedBitStreamParser.decodeNumericSegment(bits, result, count);
                  break;
                case Mode.ALPHANUMERIC:
                  _DecodedBitStreamParser.decodeAlphanumericSegment(bits, result, count, fc1InEffect);
                  break;
                case Mode.BYTE:
                  _DecodedBitStreamParser.decodeByteSegment(bits, result, count, currentCharacterSetECI, byteSegments, hints);
                  break;
                case Mode.KANJI:
                  _DecodedBitStreamParser.decodeKanjiSegment(bits, result, count);
                  break;
                default:
                  throw new FormatException();
              }
              break;
          }
        } while (mode !== Mode.TERMINATOR);
      } catch (iae) {
        throw new FormatException();
      }
      return new DecoderResult(bytes, result.toString(), byteSegments.length === 0 ? null : byteSegments, ecLevel === null ? null : ecLevel.toString(), symbolSequence, parityData);
    }
    /**
     * See specification GBT 18284-2000
     */
    static decodeHanziSegment(bits, result, count) {
      if (count * 13 > bits.available()) {
        throw new FormatException();
      }
      const buffer = new Uint8Array(2 * count);
      let offset = 0;
      while (count > 0) {
        const twoBytes = bits.readBits(13);
        let assembledTwoBytes = twoBytes / 96 << 8 & 4294967295 | twoBytes % 96;
        if (assembledTwoBytes < 959) {
          assembledTwoBytes += 41377;
        } else {
          assembledTwoBytes += 42657;
        }
        buffer[offset] = /*(byte) */
        assembledTwoBytes >> 8 & 255;
        buffer[offset + 1] = /*(byte) */
        assembledTwoBytes & 255;
        offset += 2;
        count--;
      }
      try {
        result.append(StringEncoding.decode(buffer, StringUtils.GB2312));
      } catch (ignored) {
        throw new FormatException(ignored);
      }
    }
    static decodeKanjiSegment(bits, result, count) {
      if (count * 13 > bits.available()) {
        throw new FormatException();
      }
      const buffer = new Uint8Array(2 * count);
      let offset = 0;
      while (count > 0) {
        const twoBytes = bits.readBits(13);
        let assembledTwoBytes = twoBytes / 192 << 8 & 4294967295 | twoBytes % 192;
        if (assembledTwoBytes < 7936) {
          assembledTwoBytes += 33088;
        } else {
          assembledTwoBytes += 49472;
        }
        buffer[offset] = /*(byte) */
        assembledTwoBytes >> 8;
        buffer[offset + 1] = /*(byte) */
        assembledTwoBytes;
        offset += 2;
        count--;
      }
      try {
        result.append(StringEncoding.decode(buffer, StringUtils.SHIFT_JIS));
      } catch (ignored) {
        throw new FormatException(ignored);
      }
    }
    static decodeByteSegment(bits, result, count, currentCharacterSetECI, byteSegments, hints) {
      if (8 * count > bits.available()) {
        throw new FormatException();
      }
      const readBytes = new Uint8Array(count);
      for (let i = 0; i < count; i++) {
        readBytes[i] = /*(byte) */
        bits.readBits(8);
      }
      let encoding;
      if (currentCharacterSetECI === null) {
        encoding = StringUtils.guessEncoding(readBytes, hints);
      } else {
        encoding = currentCharacterSetECI.getName();
      }
      try {
        result.append(StringEncoding.decode(readBytes, encoding));
      } catch (ignored) {
        throw new FormatException(ignored);
      }
      byteSegments.push(readBytes);
    }
    static toAlphaNumericChar(value) {
      if (value >= _DecodedBitStreamParser.ALPHANUMERIC_CHARS.length) {
        throw new FormatException();
      }
      return _DecodedBitStreamParser.ALPHANUMERIC_CHARS[value];
    }
    static decodeAlphanumericSegment(bits, result, count, fc1InEffect) {
      const start = result.length();
      while (count > 1) {
        if (bits.available() < 11) {
          throw new FormatException();
        }
        const nextTwoCharsBits = bits.readBits(11);
        result.append(_DecodedBitStreamParser.toAlphaNumericChar(Math.floor(nextTwoCharsBits / 45)));
        result.append(_DecodedBitStreamParser.toAlphaNumericChar(nextTwoCharsBits % 45));
        count -= 2;
      }
      if (count === 1) {
        if (bits.available() < 6) {
          throw new FormatException();
        }
        result.append(_DecodedBitStreamParser.toAlphaNumericChar(bits.readBits(6)));
      }
      if (fc1InEffect) {
        for (let i = start; i < result.length(); i++) {
          if (result.charAt(i) === "%") {
            if (i < result.length() - 1 && result.charAt(i + 1) === "%") {
              result.deleteCharAt(i + 1);
            } else {
              result.setCharAt(i, String.fromCharCode(29));
            }
          }
        }
      }
    }
    static decodeNumericSegment(bits, result, count) {
      while (count >= 3) {
        if (bits.available() < 10) {
          throw new FormatException();
        }
        const threeDigitsBits = bits.readBits(10);
        if (threeDigitsBits >= 1e3) {
          throw new FormatException();
        }
        result.append(_DecodedBitStreamParser.toAlphaNumericChar(Math.floor(threeDigitsBits / 100)));
        result.append(_DecodedBitStreamParser.toAlphaNumericChar(Math.floor(threeDigitsBits / 10) % 10));
        result.append(_DecodedBitStreamParser.toAlphaNumericChar(threeDigitsBits % 10));
        count -= 3;
      }
      if (count === 2) {
        if (bits.available() < 7) {
          throw new FormatException();
        }
        const twoDigitsBits = bits.readBits(7);
        if (twoDigitsBits >= 100) {
          throw new FormatException();
        }
        result.append(_DecodedBitStreamParser.toAlphaNumericChar(Math.floor(twoDigitsBits / 10)));
        result.append(_DecodedBitStreamParser.toAlphaNumericChar(twoDigitsBits % 10));
      } else if (count === 1) {
        if (bits.available() < 4) {
          throw new FormatException();
        }
        const digitBits = bits.readBits(4);
        if (digitBits >= 10) {
          throw new FormatException();
        }
        result.append(_DecodedBitStreamParser.toAlphaNumericChar(digitBits));
      }
    }
    static parseECIValue(bits) {
      const firstByte = bits.readBits(8);
      if ((firstByte & 128) === 0) {
        return firstByte & 127;
      }
      if ((firstByte & 192) === 128) {
        const secondByte = bits.readBits(8);
        return (firstByte & 63) << 8 & 4294967295 | secondByte;
      }
      if ((firstByte & 224) === 192) {
        const secondThirdBytes = bits.readBits(16);
        return (firstByte & 31) << 16 & 4294967295 | secondThirdBytes;
      }
      throw new FormatException();
    }
  };
  DecodedBitStreamParser.ALPHANUMERIC_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:";
  DecodedBitStreamParser.GB2312_SUBSET = 1;

  // node_modules/@zxing/library/es2015/core/qrcode/decoder/QRCodeDecoderMetaData.js
  var QRCodeDecoderMetaData = class {
    constructor(mirrored) {
      this.mirrored = mirrored;
    }
    /**
     * @return true if the QR Code was mirrored.
     */
    isMirrored() {
      return this.mirrored;
    }
    /**
     * Apply the result points' order correction due to mirroring.
     *
     * @param points Array of points to apply mirror correction to.
     */
    applyMirroredCorrection(points) {
      if (!this.mirrored || points === null || points.length < 3) {
        return;
      }
      const bottomLeft = points[0];
      points[0] = points[2];
      points[2] = bottomLeft;
    }
  };

  // node_modules/@zxing/library/es2015/core/qrcode/decoder/Decoder.js
  var Decoder = class {
    constructor() {
      this.rsDecoder = new ReedSolomonDecoder(GenericGF.QR_CODE_FIELD_256);
    }
    // public decode(image: boolean[][]): DecoderResult /*throws ChecksumException, FormatException*/ {
    //   return decode(image, null)
    // }
    /**
     * <p>Convenience method that can decode a QR Code represented as a 2D array of booleans.
     * "true" is taken to mean a black module.</p>
     *
     * @param image booleans representing white/black QR Code modules
     * @param hints decoding hints that should be used to influence decoding
     * @return text and bytes encoded within the QR Code
     * @throws FormatException if the QR Code cannot be decoded
     * @throws ChecksumException if error correction fails
     */
    decodeBooleanArray(image, hints) {
      return this.decodeBitMatrix(BitMatrix.parseFromBooleanArray(image), hints);
    }
    // public decodeBitMatrix(bits: BitMatrix): DecoderResult /*throws ChecksumException, FormatException*/ {
    //   return decode(bits, null)
    // }
    /**
     * <p>Decodes a QR Code represented as a {@link BitMatrix}. A 1 or "true" is taken to mean a black module.</p>
     *
     * @param bits booleans representing white/black QR Code modules
     * @param hints decoding hints that should be used to influence decoding
     * @return text and bytes encoded within the QR Code
     * @throws FormatException if the QR Code cannot be decoded
     * @throws ChecksumException if error correction fails
     */
    decodeBitMatrix(bits, hints) {
      const parser = new BitMatrixParser(bits);
      let ex = null;
      try {
        return this.decodeBitMatrixParser(parser, hints);
      } catch (e) {
        ex = e;
      }
      try {
        parser.remask();
        parser.setMirror(true);
        parser.readVersion();
        parser.readFormatInformation();
        parser.mirror();
        const result = this.decodeBitMatrixParser(parser, hints);
        result.setOther(new QRCodeDecoderMetaData(true));
        return result;
      } catch (e) {
        if (ex !== null) {
          throw ex;
        }
        throw e;
      }
    }
    decodeBitMatrixParser(parser, hints) {
      const version = parser.readVersion();
      const ecLevel = parser.readFormatInformation().getErrorCorrectionLevel();
      const codewords = parser.readCodewords();
      const dataBlocks = DataBlock.getDataBlocks(codewords, version, ecLevel);
      let totalBytes = 0;
      for (const dataBlock of dataBlocks) {
        totalBytes += dataBlock.getNumDataCodewords();
      }
      const resultBytes = new Uint8Array(totalBytes);
      let resultOffset = 0;
      for (const dataBlock of dataBlocks) {
        const codewordBytes = dataBlock.getCodewords();
        const numDataCodewords = dataBlock.getNumDataCodewords();
        this.correctErrors(codewordBytes, numDataCodewords);
        for (let i = 0; i < numDataCodewords; i++) {
          resultBytes[resultOffset++] = codewordBytes[i];
        }
      }
      return DecodedBitStreamParser.decode(resultBytes, version, ecLevel, hints);
    }
    /**
     * <p>Given data and error-correction codewords received, possibly corrupted by errors, attempts to
     * correct the errors in-place using Reed-Solomon error correction.</p>
     *
     * @param codewordBytes data and error correction codewords
     * @param numDataCodewords number of codewords that are data bytes
     * @throws ChecksumException if error correction fails
     */
    correctErrors(codewordBytes, numDataCodewords) {
      const codewordsInts = new Int32Array(codewordBytes);
      try {
        this.rsDecoder.decode(codewordsInts, codewordBytes.length - numDataCodewords);
      } catch (ignored) {
        throw new ChecksumException();
      }
      for (let i = 0; i < numDataCodewords; i++) {
        codewordBytes[i] = /*(byte) */
        codewordsInts[i];
      }
    }
  };

  // node_modules/@zxing/library/es2015/core/common/detector/MathUtils.js
  var MathUtils = class {
    constructor() {
    }
    /**
     * Ends up being a bit faster than {@link Math#round(float)}. This merely rounds its
     * argument to the nearest int, where x.5 rounds up to x+1. Semantics of this shortcut
     * differ slightly from {@link Math#round(float)} in that half rounds down for negative
     * values. -2.5 rounds to -3, not -2. For purposes here it makes no difference.
     *
     * @param d real value to round
     * @return nearest {@code int}
     */
    static round(d) {
      if (isNaN(d))
        return 0;
      if (d <= Number.MIN_SAFE_INTEGER)
        return Number.MIN_SAFE_INTEGER;
      if (d >= Number.MAX_SAFE_INTEGER)
        return Number.MAX_SAFE_INTEGER;
      return (
        /*(int) */
        d + (d < 0 ? -0.5 : 0.5) | 0
      );
    }
    // TYPESCRIPTPORT: maybe remove round method and call directly Math.round, it looks like it doesn't make sense for js
    /**
     * @param aX point A x coordinate
     * @param aY point A y coordinate
     * @param bX point B x coordinate
     * @param bY point B y coordinate
     * @return Euclidean distance between points A and B
     */
    static distance(aX, aY, bX, bY) {
      const xDiff = aX - bX;
      const yDiff = aY - bY;
      return (
        /*(float) */
        Math.sqrt(xDiff * xDiff + yDiff * yDiff)
      );
    }
    /**
     * @param aX point A x coordinate
     * @param aY point A y coordinate
     * @param bX point B x coordinate
     * @param bY point B y coordinate
     * @return Euclidean distance between points A and B
     */
    // public static distance(aX: number /*int*/, aY: number /*int*/, bX: number /*int*/, bY: number /*int*/): float {
    //   const xDiff = aX - bX
    //   const yDiff = aY - bY
    //   return (float) Math.sqrt(xDiff * xDiff + yDiff * yDiff);
    // }
    /**
     * @param array values to sum
     * @return sum of values in array
     */
    static sum(array) {
      let count = 0;
      for (let i = 0, length = array.length; i !== length; i++) {
        const a = array[i];
        count += a;
      }
      return count;
    }
  };

  // node_modules/@zxing/library/es2015/core/common/DetectorResult.js
  var DetectorResult = class {
    constructor(bits, points) {
      this.bits = bits;
      this.points = points;
    }
    getBits() {
      return this.bits;
    }
    getPoints() {
      return this.points;
    }
  };

  // node_modules/@zxing/library/es2015/core/common/GridSampler.js
  var GridSampler = class {
    /**
     * <p>Checks a set of points that have been transformed to sample points on an image against
     * the image's dimensions to see if the point are even within the image.</p>
     *
     * <p>This method will actually "nudge" the endpoints back onto the image if they are found to be
     * barely (less than 1 pixel) off the image. This accounts for imperfect detection of finder
     * patterns in an image where the QR Code runs all the way to the image border.</p>
     *
     * <p>For efficiency, the method will check points from either end of the line until one is found
     * to be within the image. Because the set of points are assumed to be linear, this is valid.</p>
     *
     * @param image image into which the points should map
     * @param points actual points in x1,y1,...,xn,yn form
     * @throws NotFoundException if an endpoint is lies outside the image boundaries
     */
    static checkAndNudgePoints(image, points) {
      const width = image.getWidth();
      const height = image.getHeight();
      let nudged = true;
      for (let offset = 0; offset < points.length && nudged; offset += 2) {
        const x = Math.floor(points[offset]);
        const y = Math.floor(points[offset + 1]);
        if (x < -1 || x > width || y < -1 || y > height) {
          throw new NotFoundException();
        }
        nudged = false;
        if (x === -1) {
          points[offset] = 0;
          nudged = true;
        } else if (x === width) {
          points[offset] = width - 1;
          nudged = true;
        }
        if (y === -1) {
          points[offset + 1] = 0;
          nudged = true;
        } else if (y === height) {
          points[offset + 1] = height - 1;
          nudged = true;
        }
      }
      nudged = true;
      for (let offset = points.length - 2; offset >= 0 && nudged; offset -= 2) {
        const x = Math.floor(points[offset]);
        const y = Math.floor(points[offset + 1]);
        if (x < -1 || x > width || y < -1 || y > height) {
          throw new NotFoundException();
        }
        nudged = false;
        if (x === -1) {
          points[offset] = 0;
          nudged = true;
        } else if (x === width) {
          points[offset] = width - 1;
          nudged = true;
        }
        if (y === -1) {
          points[offset + 1] = 0;
          nudged = true;
        } else if (y === height) {
          points[offset + 1] = height - 1;
          nudged = true;
        }
      }
    }
  };
  var GridSampler_default = GridSampler;

  // node_modules/@zxing/library/es2015/core/common/PerspectiveTransform.js
  var PerspectiveTransform = class _PerspectiveTransform {
    constructor(a11, a21, a31, a12, a22, a32, a13, a23, a33) {
      this.a11 = a11;
      this.a21 = a21;
      this.a31 = a31;
      this.a12 = a12;
      this.a22 = a22;
      this.a32 = a32;
      this.a13 = a13;
      this.a23 = a23;
      this.a33 = a33;
    }
    static quadrilateralToQuadrilateral(x0, y0, x1, y1, x2, y2, x3, y3, x0p, y0p, x1p, y1p, x2p, y2p, x3p, y3p) {
      const qToS = _PerspectiveTransform.quadrilateralToSquare(x0, y0, x1, y1, x2, y2, x3, y3);
      const sToQ = _PerspectiveTransform.squareToQuadrilateral(x0p, y0p, x1p, y1p, x2p, y2p, x3p, y3p);
      return sToQ.times(qToS);
    }
    transformPoints(points) {
      const max = points.length;
      const a11 = this.a11;
      const a12 = this.a12;
      const a13 = this.a13;
      const a21 = this.a21;
      const a22 = this.a22;
      const a23 = this.a23;
      const a31 = this.a31;
      const a32 = this.a32;
      const a33 = this.a33;
      for (let i = 0; i < max; i += 2) {
        const x = points[i];
        const y = points[i + 1];
        const denominator = a13 * x + a23 * y + a33;
        points[i] = (a11 * x + a21 * y + a31) / denominator;
        points[i + 1] = (a12 * x + a22 * y + a32) / denominator;
      }
    }
    transformPointsWithValues(xValues, yValues) {
      const a11 = this.a11;
      const a12 = this.a12;
      const a13 = this.a13;
      const a21 = this.a21;
      const a22 = this.a22;
      const a23 = this.a23;
      const a31 = this.a31;
      const a32 = this.a32;
      const a33 = this.a33;
      const n = xValues.length;
      for (let i = 0; i < n; i++) {
        const x = xValues[i];
        const y = yValues[i];
        const denominator = a13 * x + a23 * y + a33;
        xValues[i] = (a11 * x + a21 * y + a31) / denominator;
        yValues[i] = (a12 * x + a22 * y + a32) / denominator;
      }
    }
    static squareToQuadrilateral(x0, y0, x1, y1, x2, y2, x3, y3) {
      const dx3 = x0 - x1 + x2 - x3;
      const dy3 = y0 - y1 + y2 - y3;
      if (dx3 === 0 && dy3 === 0) {
        return new _PerspectiveTransform(x1 - x0, x2 - x1, x0, y1 - y0, y2 - y1, y0, 0, 0, 1);
      } else {
        const dx1 = x1 - x2;
        const dx2 = x3 - x2;
        const dy1 = y1 - y2;
        const dy2 = y3 - y2;
        const denominator = dx1 * dy2 - dx2 * dy1;
        const a13 = (dx3 * dy2 - dx2 * dy3) / denominator;
        const a23 = (dx1 * dy3 - dx3 * dy1) / denominator;
        return new _PerspectiveTransform(x1 - x0 + a13 * x1, x3 - x0 + a23 * x3, x0, y1 - y0 + a13 * y1, y3 - y0 + a23 * y3, y0, a13, a23, 1);
      }
    }
    static quadrilateralToSquare(x0, y0, x1, y1, x2, y2, x3, y3) {
      return _PerspectiveTransform.squareToQuadrilateral(x0, y0, x1, y1, x2, y2, x3, y3).buildAdjoint();
    }
    buildAdjoint() {
      return new _PerspectiveTransform(this.a22 * this.a33 - this.a23 * this.a32, this.a23 * this.a31 - this.a21 * this.a33, this.a21 * this.a32 - this.a22 * this.a31, this.a13 * this.a32 - this.a12 * this.a33, this.a11 * this.a33 - this.a13 * this.a31, this.a12 * this.a31 - this.a11 * this.a32, this.a12 * this.a23 - this.a13 * this.a22, this.a13 * this.a21 - this.a11 * this.a23, this.a11 * this.a22 - this.a12 * this.a21);
    }
    times(other) {
      return new _PerspectiveTransform(this.a11 * other.a11 + this.a21 * other.a12 + this.a31 * other.a13, this.a11 * other.a21 + this.a21 * other.a22 + this.a31 * other.a23, this.a11 * other.a31 + this.a21 * other.a32 + this.a31 * other.a33, this.a12 * other.a11 + this.a22 * other.a12 + this.a32 * other.a13, this.a12 * other.a21 + this.a22 * other.a22 + this.a32 * other.a23, this.a12 * other.a31 + this.a22 * other.a32 + this.a32 * other.a33, this.a13 * other.a11 + this.a23 * other.a12 + this.a33 * other.a13, this.a13 * other.a21 + this.a23 * other.a22 + this.a33 * other.a23, this.a13 * other.a31 + this.a23 * other.a32 + this.a33 * other.a33);
    }
  };

  // node_modules/@zxing/library/es2015/core/common/DefaultGridSampler.js
  var DefaultGridSampler = class extends GridSampler_default {
    /*@Override*/
    sampleGrid(image, dimensionX, dimensionY, p1ToX, p1ToY, p2ToX, p2ToY, p3ToX, p3ToY, p4ToX, p4ToY, p1FromX, p1FromY, p2FromX, p2FromY, p3FromX, p3FromY, p4FromX, p4FromY) {
      const transform = PerspectiveTransform.quadrilateralToQuadrilateral(p1ToX, p1ToY, p2ToX, p2ToY, p3ToX, p3ToY, p4ToX, p4ToY, p1FromX, p1FromY, p2FromX, p2FromY, p3FromX, p3FromY, p4FromX, p4FromY);
      return this.sampleGridWithTransform(image, dimensionX, dimensionY, transform);
    }
    /*@Override*/
    sampleGridWithTransform(image, dimensionX, dimensionY, transform) {
      if (dimensionX <= 0 || dimensionY <= 0) {
        throw new NotFoundException();
      }
      const bits = new BitMatrix(dimensionX, dimensionY);
      const points = new Float32Array(2 * dimensionX);
      for (let y = 0; y < dimensionY; y++) {
        const max = points.length;
        const iValue = y + 0.5;
        for (let x = 0; x < max; x += 2) {
          points[x] = x / 2 + 0.5;
          points[x + 1] = iValue;
        }
        transform.transformPoints(points);
        GridSampler_default.checkAndNudgePoints(image, points);
        try {
          for (let x = 0; x < max; x += 2) {
            if (image.get(Math.floor(points[x]), Math.floor(points[x + 1]))) {
              bits.set(x / 2, y);
            }
          }
        } catch (aioobe) {
          throw new NotFoundException();
        }
      }
      return bits;
    }
  };

  // node_modules/@zxing/library/es2015/core/common/GridSamplerInstance.js
  var GridSamplerInstance = class _GridSamplerInstance {
    /**
     * Sets the implementation of GridSampler used by the library. One global
     * instance is stored, which may sound problematic. But, the implementation provided
     * ought to be appropriate for the entire platform, and all uses of this library
     * in the whole lifetime of the JVM. For instance, an Android activity can swap in
     * an implementation that takes advantage of native platform libraries.
     *
     * @param newGridSampler The platform-specific object to install.
     */
    static setGridSampler(newGridSampler) {
      _GridSamplerInstance.gridSampler = newGridSampler;
    }
    /**
     * @return the current implementation of GridSampler
     */
    static getInstance() {
      return _GridSamplerInstance.gridSampler;
    }
  };
  GridSamplerInstance.gridSampler = new DefaultGridSampler();

  // node_modules/@zxing/library/es2015/core/util/Float.js
  var Float = class {
    /**
     * SincTS has no difference between int and float, there's all numbers,
     * this is used only to polyfill Java code.
     */
    static floatToIntBits(f) {
      return f;
    }
  };
  Float.MAX_VALUE = Number.MAX_SAFE_INTEGER;

  // node_modules/@zxing/library/es2015/core/ResultPoint.js
  var ResultPoint = class _ResultPoint {
    constructor(x, y) {
      this.x = x;
      this.y = y;
    }
    getX() {
      return this.x;
    }
    getY() {
      return this.y;
    }
    /*@Override*/
    equals(other) {
      if (other instanceof _ResultPoint) {
        const otherPoint = other;
        return this.x === otherPoint.x && this.y === otherPoint.y;
      }
      return false;
    }
    /*@Override*/
    hashCode() {
      return 31 * Float.floatToIntBits(this.x) + Float.floatToIntBits(this.y);
    }
    /*@Override*/
    toString() {
      return "(" + this.x + "," + this.y + ")";
    }
    /**
     * Orders an array of three ResultPoints in an order [A,B,C] such that AB is less than AC
     * and BC is less than AC, and the angle between BC and BA is less than 180 degrees.
     *
     * @param patterns array of three {@code ResultPoint} to order
     */
    static orderBestPatterns(patterns) {
      const zeroOneDistance = this.distance(patterns[0], patterns[1]);
      const oneTwoDistance = this.distance(patterns[1], patterns[2]);
      const zeroTwoDistance = this.distance(patterns[0], patterns[2]);
      let pointA;
      let pointB;
      let pointC;
      if (oneTwoDistance >= zeroOneDistance && oneTwoDistance >= zeroTwoDistance) {
        pointB = patterns[0];
        pointA = patterns[1];
        pointC = patterns[2];
      } else if (zeroTwoDistance >= oneTwoDistance && zeroTwoDistance >= zeroOneDistance) {
        pointB = patterns[1];
        pointA = patterns[0];
        pointC = patterns[2];
      } else {
        pointB = patterns[2];
        pointA = patterns[0];
        pointC = patterns[1];
      }
      if (this.crossProductZ(pointA, pointB, pointC) < 0) {
        const temp = pointA;
        pointA = pointC;
        pointC = temp;
      }
      patterns[0] = pointA;
      patterns[1] = pointB;
      patterns[2] = pointC;
    }
    /**
     * @param pattern1 first pattern
     * @param pattern2 second pattern
     * @return distance between two points
     */
    static distance(pattern1, pattern2) {
      return MathUtils.distance(pattern1.x, pattern1.y, pattern2.x, pattern2.y);
    }
    /**
     * Returns the z component of the cross product between vectors BC and BA.
     */
    static crossProductZ(pointA, pointB, pointC) {
      const bX = pointB.x;
      const bY = pointB.y;
      return (pointC.x - bX) * (pointA.y - bY) - (pointC.y - bY) * (pointA.x - bX);
    }
  };

  // node_modules/@zxing/library/es2015/core/qrcode/detector/AlignmentPattern.js
  var AlignmentPattern = class _AlignmentPattern extends ResultPoint {
    constructor(posX, posY, estimatedModuleSize) {
      super(posX, posY);
      this.estimatedModuleSize = estimatedModuleSize;
    }
    /**
     * <p>Determines if this alignment pattern "about equals" an alignment pattern at the stated
     * position and size -- meaning, it is at nearly the same center with nearly the same size.</p>
     */
    aboutEquals(moduleSize, i, j) {
      if (Math.abs(i - this.getY()) <= moduleSize && Math.abs(j - this.getX()) <= moduleSize) {
        const moduleSizeDiff = Math.abs(moduleSize - this.estimatedModuleSize);
        return moduleSizeDiff <= 1 || moduleSizeDiff <= this.estimatedModuleSize;
      }
      return false;
    }
    /**
     * Combines this object's current estimate of a finder pattern position and module size
     * with a new estimate. It returns a new {@code FinderPattern} containing an average of the two.
     */
    combineEstimate(i, j, newModuleSize) {
      const combinedX = (this.getX() + j) / 2;
      const combinedY = (this.getY() + i) / 2;
      const combinedModuleSize = (this.estimatedModuleSize + newModuleSize) / 2;
      return new _AlignmentPattern(combinedX, combinedY, combinedModuleSize);
    }
  };

  // node_modules/@zxing/library/es2015/core/qrcode/detector/AlignmentPatternFinder.js
  var AlignmentPatternFinder = class _AlignmentPatternFinder {
    /**
     * <p>Creates a finder that will look in a portion of the whole image.</p>
     *
     * @param image image to search
     * @param startX left column from which to start searching
     * @param startY top row from which to start searching
     * @param width width of region to search
     * @param height height of region to search
     * @param moduleSize estimated module size so far
     */
    constructor(image, startX, startY, width, height, moduleSize, resultPointCallback) {
      this.image = image;
      this.startX = startX;
      this.startY = startY;
      this.width = width;
      this.height = height;
      this.moduleSize = moduleSize;
      this.resultPointCallback = resultPointCallback;
      this.possibleCenters = [];
      this.crossCheckStateCount = new Int32Array(3);
    }
    /**
     * <p>This method attempts to find the bottom-right alignment pattern in the image. It is a bit messy since
     * it's pretty performance-critical and so is written to be fast foremost.</p>
     *
     * @return {@link AlignmentPattern} if found
     * @throws NotFoundException if not found
     */
    find() {
      const startX = this.startX;
      const height = this.height;
      const width = this.width;
      const maxJ = startX + width;
      const middleI = this.startY + height / 2;
      const stateCount = new Int32Array(3);
      const image = this.image;
      for (let iGen = 0; iGen < height; iGen++) {
        const i = middleI + ((iGen & 1) === 0 ? Math.floor((iGen + 1) / 2) : -Math.floor((iGen + 1) / 2));
        stateCount[0] = 0;
        stateCount[1] = 0;
        stateCount[2] = 0;
        let j = startX;
        while (j < maxJ && !image.get(j, i)) {
          j++;
        }
        let currentState = 0;
        while (j < maxJ) {
          if (image.get(j, i)) {
            if (currentState === 1) {
              stateCount[1]++;
            } else {
              if (currentState === 2) {
                if (this.foundPatternCross(stateCount)) {
                  const confirmed = this.handlePossibleCenter(stateCount, i, j);
                  if (confirmed !== null) {
                    return confirmed;
                  }
                }
                stateCount[0] = stateCount[2];
                stateCount[1] = 1;
                stateCount[2] = 0;
                currentState = 1;
              } else {
                stateCount[++currentState]++;
              }
            }
          } else {
            if (currentState === 1) {
              currentState++;
            }
            stateCount[currentState]++;
          }
          j++;
        }
        if (this.foundPatternCross(stateCount)) {
          const confirmed = this.handlePossibleCenter(stateCount, i, maxJ);
          if (confirmed !== null) {
            return confirmed;
          }
        }
      }
      if (this.possibleCenters.length !== 0) {
        return this.possibleCenters[0];
      }
      throw new NotFoundException();
    }
    /**
     * Given a count of black/white/black pixels just seen and an end position,
     * figures the location of the center of this black/white/black run.
     */
    static centerFromEnd(stateCount, end) {
      return end - stateCount[2] - stateCount[1] / 2;
    }
    /**
     * @param stateCount count of black/white/black pixels just read
     * @return true iff the proportions of the counts is close enough to the 1/1/1 ratios
     *         used by alignment patterns to be considered a match
     */
    foundPatternCross(stateCount) {
      const moduleSize = this.moduleSize;
      const maxVariance = moduleSize / 2;
      for (let i = 0; i < 3; i++) {
        if (Math.abs(moduleSize - stateCount[i]) >= maxVariance) {
          return false;
        }
      }
      return true;
    }
    /**
     * <p>After a horizontal scan finds a potential alignment pattern, this method
     * "cross-checks" by scanning down vertically through the center of the possible
     * alignment pattern to see if the same proportion is detected.</p>
     *
     * @param startI row where an alignment pattern was detected
     * @param centerJ center of the section that appears to cross an alignment pattern
     * @param maxCount maximum reasonable number of modules that should be
     * observed in any reading state, based on the results of the horizontal scan
     * @return vertical center of alignment pattern, or {@link Float#NaN} if not found
     */
    crossCheckVertical(startI, centerJ, maxCount, originalStateCountTotal) {
      const image = this.image;
      const maxI = image.getHeight();
      const stateCount = this.crossCheckStateCount;
      stateCount[0] = 0;
      stateCount[1] = 0;
      stateCount[2] = 0;
      let i = startI;
      while (i >= 0 && image.get(centerJ, i) && stateCount[1] <= maxCount) {
        stateCount[1]++;
        i--;
      }
      if (i < 0 || stateCount[1] > maxCount) {
        return NaN;
      }
      while (i >= 0 && !image.get(centerJ, i) && stateCount[0] <= maxCount) {
        stateCount[0]++;
        i--;
      }
      if (stateCount[0] > maxCount) {
        return NaN;
      }
      i = startI + 1;
      while (i < maxI && image.get(centerJ, i) && stateCount[1] <= maxCount) {
        stateCount[1]++;
        i++;
      }
      if (i === maxI || stateCount[1] > maxCount) {
        return NaN;
      }
      while (i < maxI && !image.get(centerJ, i) && stateCount[2] <= maxCount) {
        stateCount[2]++;
        i++;
      }
      if (stateCount[2] > maxCount) {
        return NaN;
      }
      const stateCountTotal = stateCount[0] + stateCount[1] + stateCount[2];
      if (5 * Math.abs(stateCountTotal - originalStateCountTotal) >= 2 * originalStateCountTotal) {
        return NaN;
      }
      return this.foundPatternCross(stateCount) ? _AlignmentPatternFinder.centerFromEnd(stateCount, i) : NaN;
    }
    /**
     * <p>This is called when a horizontal scan finds a possible alignment pattern. It will
     * cross check with a vertical scan, and if successful, will see if this pattern had been
     * found on a previous horizontal scan. If so, we consider it confirmed and conclude we have
     * found the alignment pattern.</p>
     *
     * @param stateCount reading state module counts from horizontal scan
     * @param i row where alignment pattern may be found
     * @param j end of possible alignment pattern in row
     * @return {@link AlignmentPattern} if we have found the same pattern twice, or null if not
     */
    handlePossibleCenter(stateCount, i, j) {
      const stateCountTotal = stateCount[0] + stateCount[1] + stateCount[2];
      const centerJ = _AlignmentPatternFinder.centerFromEnd(stateCount, j);
      const centerI = this.crossCheckVertical(
        i,
        /*(int) */
        centerJ,
        2 * stateCount[1],
        stateCountTotal
      );
      if (!isNaN(centerI)) {
        const estimatedModuleSize = (stateCount[0] + stateCount[1] + stateCount[2]) / 3;
        for (const center of this.possibleCenters) {
          if (center.aboutEquals(estimatedModuleSize, centerI, centerJ)) {
            return center.combineEstimate(centerI, centerJ, estimatedModuleSize);
          }
        }
        const point = new AlignmentPattern(centerJ, centerI, estimatedModuleSize);
        this.possibleCenters.push(point);
        if (this.resultPointCallback !== null && this.resultPointCallback !== void 0) {
          this.resultPointCallback.foundPossibleResultPoint(point);
        }
      }
      return null;
    }
  };

  // node_modules/@zxing/library/es2015/core/qrcode/detector/FinderPattern.js
  var FinderPattern = class _FinderPattern extends ResultPoint {
    // FinderPattern(posX: number/*float*/, posY: number/*float*/, estimatedModuleSize: number/*float*/) {
    //   this(posX, posY, estimatedModuleSize, 1)
    // }
    constructor(posX, posY, estimatedModuleSize, count) {
      super(posX, posY);
      this.estimatedModuleSize = estimatedModuleSize;
      this.count = count;
      if (void 0 === count) {
        this.count = 1;
      }
    }
    getEstimatedModuleSize() {
      return this.estimatedModuleSize;
    }
    getCount() {
      return this.count;
    }
    /*
    void incrementCount() {
      this.count++
    }
     */
    /**
     * <p>Determines if this finder pattern "about equals" a finder pattern at the stated
     * position and size -- meaning, it is at nearly the same center with nearly the same size.</p>
     */
    aboutEquals(moduleSize, i, j) {
      if (Math.abs(i - this.getY()) <= moduleSize && Math.abs(j - this.getX()) <= moduleSize) {
        const moduleSizeDiff = Math.abs(moduleSize - this.estimatedModuleSize);
        return moduleSizeDiff <= 1 || moduleSizeDiff <= this.estimatedModuleSize;
      }
      return false;
    }
    /**
     * Combines this object's current estimate of a finder pattern position and module size
     * with a new estimate. It returns a new {@code FinderPattern} containing a weighted average
     * based on count.
     */
    combineEstimate(i, j, newModuleSize) {
      const combinedCount = this.count + 1;
      const combinedX = (this.count * this.getX() + j) / combinedCount;
      const combinedY = (this.count * this.getY() + i) / combinedCount;
      const combinedModuleSize = (this.count * this.estimatedModuleSize + newModuleSize) / combinedCount;
      return new _FinderPattern(combinedX, combinedY, combinedModuleSize, combinedCount);
    }
  };

  // node_modules/@zxing/library/es2015/core/qrcode/detector/FinderPatternInfo.js
  var FinderPatternInfo = class {
    constructor(patternCenters) {
      this.bottomLeft = patternCenters[0];
      this.topLeft = patternCenters[1];
      this.topRight = patternCenters[2];
    }
    getBottomLeft() {
      return this.bottomLeft;
    }
    getTopLeft() {
      return this.topLeft;
    }
    getTopRight() {
      return this.topRight;
    }
  };

  // node_modules/@zxing/library/es2015/core/qrcode/detector/FinderPatternFinder.js
  var FinderPatternFinder = class _FinderPatternFinder {
    /**
     * <p>Creates a finder that will search the image for three finder patterns.</p>
     *
     * @param image image to search
     */
    // public constructor(image: BitMatrix) {
    //   this(image, null)
    // }
    constructor(image, resultPointCallback) {
      this.image = image;
      this.resultPointCallback = resultPointCallback;
      this.possibleCenters = [];
      this.crossCheckStateCount = new Int32Array(5);
      this.resultPointCallback = resultPointCallback;
    }
    getImage() {
      return this.image;
    }
    getPossibleCenters() {
      return this.possibleCenters;
    }
    find(hints) {
      const tryHarder = hints !== null && hints !== void 0 && void 0 !== hints.get(DecodeHintType_default.TRY_HARDER);
      const pureBarcode = hints !== null && hints !== void 0 && void 0 !== hints.get(DecodeHintType_default.PURE_BARCODE);
      const image = this.image;
      const maxI = image.getHeight();
      const maxJ = image.getWidth();
      let iSkip = Math.floor(3 * maxI / (4 * _FinderPatternFinder.MAX_MODULES));
      if (iSkip < _FinderPatternFinder.MIN_SKIP || tryHarder) {
        iSkip = _FinderPatternFinder.MIN_SKIP;
      }
      let done = false;
      const stateCount = new Int32Array(5);
      for (let i = iSkip - 1; i < maxI && !done; i += iSkip) {
        stateCount[0] = 0;
        stateCount[1] = 0;
        stateCount[2] = 0;
        stateCount[3] = 0;
        stateCount[4] = 0;
        let currentState = 0;
        for (let j = 0; j < maxJ; j++) {
          if (image.get(j, i)) {
            if ((currentState & 1) === 1) {
              currentState++;
            }
            stateCount[currentState]++;
          } else {
            if ((currentState & 1) === 0) {
              if (currentState === 4) {
                if (_FinderPatternFinder.foundPatternCross(stateCount)) {
                  const confirmed = this.handlePossibleCenter(stateCount, i, j, pureBarcode);
                  if (confirmed === true) {
                    iSkip = 2;
                    if (this.hasSkipped === true) {
                      done = this.haveMultiplyConfirmedCenters();
                    } else {
                      const rowSkip = this.findRowSkip();
                      if (rowSkip > stateCount[2]) {
                        i += rowSkip - stateCount[2] - iSkip;
                        j = maxJ - 1;
                      }
                    }
                  } else {
                    stateCount[0] = stateCount[2];
                    stateCount[1] = stateCount[3];
                    stateCount[2] = stateCount[4];
                    stateCount[3] = 1;
                    stateCount[4] = 0;
                    currentState = 3;
                    continue;
                  }
                  currentState = 0;
                  stateCount[0] = 0;
                  stateCount[1] = 0;
                  stateCount[2] = 0;
                  stateCount[3] = 0;
                  stateCount[4] = 0;
                } else {
                  stateCount[0] = stateCount[2];
                  stateCount[1] = stateCount[3];
                  stateCount[2] = stateCount[4];
                  stateCount[3] = 1;
                  stateCount[4] = 0;
                  currentState = 3;
                }
              } else {
                stateCount[++currentState]++;
              }
            } else {
              stateCount[currentState]++;
            }
          }
        }
        if (_FinderPatternFinder.foundPatternCross(stateCount)) {
          const confirmed = this.handlePossibleCenter(stateCount, i, maxJ, pureBarcode);
          if (confirmed === true) {
            iSkip = stateCount[0];
            if (this.hasSkipped) {
              done = this.haveMultiplyConfirmedCenters();
            }
          }
        }
      }
      const patternInfo = this.selectBestPatterns();
      ResultPoint.orderBestPatterns(patternInfo);
      return new FinderPatternInfo(patternInfo);
    }
    /**
     * Given a count of black/white/black/white/black pixels just seen and an end position,
     * figures the location of the center of this run.
     */
    static centerFromEnd(stateCount, end) {
      return end - stateCount[4] - stateCount[3] - stateCount[2] / 2;
    }
    /**
     * @param stateCount count of black/white/black/white/black pixels just read
     * @return true iff the proportions of the counts is close enough to the 1/1/3/1/1 ratios
     *         used by finder patterns to be considered a match
     */
    static foundPatternCross(stateCount) {
      let totalModuleSize = 0;
      for (let i = 0; i < 5; i++) {
        const count = stateCount[i];
        if (count === 0) {
          return false;
        }
        totalModuleSize += count;
      }
      if (totalModuleSize < 7) {
        return false;
      }
      const moduleSize = totalModuleSize / 7;
      const maxVariance = moduleSize / 2;
      return Math.abs(moduleSize - stateCount[0]) < maxVariance && Math.abs(moduleSize - stateCount[1]) < maxVariance && Math.abs(3 * moduleSize - stateCount[2]) < 3 * maxVariance && Math.abs(moduleSize - stateCount[3]) < maxVariance && Math.abs(moduleSize - stateCount[4]) < maxVariance;
    }
    getCrossCheckStateCount() {
      const crossCheckStateCount = this.crossCheckStateCount;
      crossCheckStateCount[0] = 0;
      crossCheckStateCount[1] = 0;
      crossCheckStateCount[2] = 0;
      crossCheckStateCount[3] = 0;
      crossCheckStateCount[4] = 0;
      return crossCheckStateCount;
    }
    /**
     * After a vertical and horizontal scan finds a potential finder pattern, this method
     * "cross-cross-cross-checks" by scanning down diagonally through the center of the possible
     * finder pattern to see if the same proportion is detected.
     *
     * @param startI row where a finder pattern was detected
     * @param centerJ center of the section that appears to cross a finder pattern
     * @param maxCount maximum reasonable number of modules that should be
     *  observed in any reading state, based on the results of the horizontal scan
     * @param originalStateCountTotal The original state count total.
     * @return true if proportions are withing expected limits
     */
    crossCheckDiagonal(startI, centerJ, maxCount, originalStateCountTotal) {
      const stateCount = this.getCrossCheckStateCount();
      let i = 0;
      const image = this.image;
      while (startI >= i && centerJ >= i && image.get(centerJ - i, startI - i)) {
        stateCount[2]++;
        i++;
      }
      if (startI < i || centerJ < i) {
        return false;
      }
      while (startI >= i && centerJ >= i && !image.get(centerJ - i, startI - i) && stateCount[1] <= maxCount) {
        stateCount[1]++;
        i++;
      }
      if (startI < i || centerJ < i || stateCount[1] > maxCount) {
        return false;
      }
      while (startI >= i && centerJ >= i && image.get(centerJ - i, startI - i) && stateCount[0] <= maxCount) {
        stateCount[0]++;
        i++;
      }
      if (stateCount[0] > maxCount) {
        return false;
      }
      const maxI = image.getHeight();
      const maxJ = image.getWidth();
      i = 1;
      while (startI + i < maxI && centerJ + i < maxJ && image.get(centerJ + i, startI + i)) {
        stateCount[2]++;
        i++;
      }
      if (startI + i >= maxI || centerJ + i >= maxJ) {
        return false;
      }
      while (startI + i < maxI && centerJ + i < maxJ && !image.get(centerJ + i, startI + i) && stateCount[3] < maxCount) {
        stateCount[3]++;
        i++;
      }
      if (startI + i >= maxI || centerJ + i >= maxJ || stateCount[3] >= maxCount) {
        return false;
      }
      while (startI + i < maxI && centerJ + i < maxJ && image.get(centerJ + i, startI + i) && stateCount[4] < maxCount) {
        stateCount[4]++;
        i++;
      }
      if (stateCount[4] >= maxCount) {
        return false;
      }
      const stateCountTotal = stateCount[0] + stateCount[1] + stateCount[2] + stateCount[3] + stateCount[4];
      return Math.abs(stateCountTotal - originalStateCountTotal) < 2 * originalStateCountTotal && _FinderPatternFinder.foundPatternCross(stateCount);
    }
    /**
     * <p>After a horizontal scan finds a potential finder pattern, this method
     * "cross-checks" by scanning down vertically through the center of the possible
     * finder pattern to see if the same proportion is detected.</p>
     *
     * @param startI row where a finder pattern was detected
     * @param centerJ center of the section that appears to cross a finder pattern
     * @param maxCount maximum reasonable number of modules that should be
     * observed in any reading state, based on the results of the horizontal scan
     * @return vertical center of finder pattern, or {@link Float#NaN} if not found
     */
    crossCheckVertical(startI, centerJ, maxCount, originalStateCountTotal) {
      const image = this.image;
      const maxI = image.getHeight();
      const stateCount = this.getCrossCheckStateCount();
      let i = startI;
      while (i >= 0 && image.get(centerJ, i)) {
        stateCount[2]++;
        i--;
      }
      if (i < 0) {
        return NaN;
      }
      while (i >= 0 && !image.get(centerJ, i) && stateCount[1] <= maxCount) {
        stateCount[1]++;
        i--;
      }
      if (i < 0 || stateCount[1] > maxCount) {
        return NaN;
      }
      while (i >= 0 && image.get(centerJ, i) && stateCount[0] <= maxCount) {
        stateCount[0]++;
        i--;
      }
      if (stateCount[0] > maxCount) {
        return NaN;
      }
      i = startI + 1;
      while (i < maxI && image.get(centerJ, i)) {
        stateCount[2]++;
        i++;
      }
      if (i === maxI) {
        return NaN;
      }
      while (i < maxI && !image.get(centerJ, i) && stateCount[3] < maxCount) {
        stateCount[3]++;
        i++;
      }
      if (i === maxI || stateCount[3] >= maxCount) {
        return NaN;
      }
      while (i < maxI && image.get(centerJ, i) && stateCount[4] < maxCount) {
        stateCount[4]++;
        i++;
      }
      if (stateCount[4] >= maxCount) {
        return NaN;
      }
      const stateCountTotal = stateCount[0] + stateCount[1] + stateCount[2] + stateCount[3] + stateCount[4];
      if (5 * Math.abs(stateCountTotal - originalStateCountTotal) >= 2 * originalStateCountTotal) {
        return NaN;
      }
      return _FinderPatternFinder.foundPatternCross(stateCount) ? _FinderPatternFinder.centerFromEnd(stateCount, i) : NaN;
    }
    /**
     * <p>Like {@link #crossCheckVertical(int, int, int, int)}, and in fact is basically identical,
     * except it reads horizontally instead of vertically. This is used to cross-cross
     * check a vertical cross check and locate the real center of the alignment pattern.</p>
     */
    crossCheckHorizontal(startJ, centerI, maxCount, originalStateCountTotal) {
      const image = this.image;
      const maxJ = image.getWidth();
      const stateCount = this.getCrossCheckStateCount();
      let j = startJ;
      while (j >= 0 && image.get(j, centerI)) {
        stateCount[2]++;
        j--;
      }
      if (j < 0) {
        return NaN;
      }
      while (j >= 0 && !image.get(j, centerI) && stateCount[1] <= maxCount) {
        stateCount[1]++;
        j--;
      }
      if (j < 0 || stateCount[1] > maxCount) {
        return NaN;
      }
      while (j >= 0 && image.get(j, centerI) && stateCount[0] <= maxCount) {
        stateCount[0]++;
        j--;
      }
      if (stateCount[0] > maxCount) {
        return NaN;
      }
      j = startJ + 1;
      while (j < maxJ && image.get(j, centerI)) {
        stateCount[2]++;
        j++;
      }
      if (j === maxJ) {
        return NaN;
      }
      while (j < maxJ && !image.get(j, centerI) && stateCount[3] < maxCount) {
        stateCount[3]++;
        j++;
      }
      if (j === maxJ || stateCount[3] >= maxCount) {
        return NaN;
      }
      while (j < maxJ && image.get(j, centerI) && stateCount[4] < maxCount) {
        stateCount[4]++;
        j++;
      }
      if (stateCount[4] >= maxCount) {
        return NaN;
      }
      const stateCountTotal = stateCount[0] + stateCount[1] + stateCount[2] + stateCount[3] + stateCount[4];
      if (5 * Math.abs(stateCountTotal - originalStateCountTotal) >= originalStateCountTotal) {
        return NaN;
      }
      return _FinderPatternFinder.foundPatternCross(stateCount) ? _FinderPatternFinder.centerFromEnd(stateCount, j) : NaN;
    }
    /**
     * <p>This is called when a horizontal scan finds a possible alignment pattern. It will
     * cross check with a vertical scan, and if successful, will, ah, cross-cross-check
     * with another horizontal scan. This is needed primarily to locate the real horizontal
     * center of the pattern in cases of extreme skew.
     * And then we cross-cross-cross check with another diagonal scan.</p>
     *
     * <p>If that succeeds the finder pattern location is added to a list that tracks
     * the number of times each location has been nearly-matched as a finder pattern.
     * Each additional find is more evidence that the location is in fact a finder
     * pattern center
     *
     * @param stateCount reading state module counts from horizontal scan
     * @param i row where finder pattern may be found
     * @param j end of possible finder pattern in row
     * @param pureBarcode true if in "pure barcode" mode
     * @return true if a finder pattern candidate was found this time
     */
    handlePossibleCenter(stateCount, i, j, pureBarcode) {
      const stateCountTotal = stateCount[0] + stateCount[1] + stateCount[2] + stateCount[3] + stateCount[4];
      let centerJ = _FinderPatternFinder.centerFromEnd(stateCount, j);
      let centerI = this.crossCheckVertical(
        i,
        /*(int) */
        Math.floor(centerJ),
        stateCount[2],
        stateCountTotal
      );
      if (!isNaN(centerI)) {
        centerJ = this.crossCheckHorizontal(
          /*(int) */
          Math.floor(centerJ),
          /*(int) */
          Math.floor(centerI),
          stateCount[2],
          stateCountTotal
        );
        if (!isNaN(centerJ) && (!pureBarcode || this.crossCheckDiagonal(
          /*(int) */
          Math.floor(centerI),
          /*(int) */
          Math.floor(centerJ),
          stateCount[2],
          stateCountTotal
        ))) {
          const estimatedModuleSize = stateCountTotal / 7;
          let found = false;
          const possibleCenters = this.possibleCenters;
          for (let index = 0, length = possibleCenters.length; index < length; index++) {
            const center = possibleCenters[index];
            if (center.aboutEquals(estimatedModuleSize, centerI, centerJ)) {
              possibleCenters[index] = center.combineEstimate(centerI, centerJ, estimatedModuleSize);
              found = true;
              break;
            }
          }
          if (!found) {
            const point = new FinderPattern(centerJ, centerI, estimatedModuleSize);
            possibleCenters.push(point);
            if (this.resultPointCallback !== null && this.resultPointCallback !== void 0) {
              this.resultPointCallback.foundPossibleResultPoint(point);
            }
          }
          return true;
        }
      }
      return false;
    }
    /**
     * @return number of rows we could safely skip during scanning, based on the first
     *         two finder patterns that have been located. In some cases their position will
     *         allow us to infer that the third pattern must lie below a certain point farther
     *         down in the image.
     */
    findRowSkip() {
      const max = this.possibleCenters.length;
      if (max <= 1) {
        return 0;
      }
      let firstConfirmedCenter = null;
      for (const center of this.possibleCenters) {
        if (center.getCount() >= _FinderPatternFinder.CENTER_QUORUM) {
          if (firstConfirmedCenter == null) {
            firstConfirmedCenter = center;
          } else {
            this.hasSkipped = true;
            return (
              /*(int) */
              Math.floor((Math.abs(firstConfirmedCenter.getX() - center.getX()) - Math.abs(firstConfirmedCenter.getY() - center.getY())) / 2)
            );
          }
        }
      }
      return 0;
    }
    /**
     * @return true iff we have found at least 3 finder patterns that have been detected
     *         at least {@link #CENTER_QUORUM} times each, and, the estimated module size of the
     *         candidates is "pretty similar"
     */
    haveMultiplyConfirmedCenters() {
      let confirmedCount = 0;
      let totalModuleSize = 0;
      const max = this.possibleCenters.length;
      for (const pattern of this.possibleCenters) {
        if (pattern.getCount() >= _FinderPatternFinder.CENTER_QUORUM) {
          confirmedCount++;
          totalModuleSize += pattern.getEstimatedModuleSize();
        }
      }
      if (confirmedCount < 3) {
        return false;
      }
      const average = totalModuleSize / max;
      let totalDeviation = 0;
      for (const pattern of this.possibleCenters) {
        totalDeviation += Math.abs(pattern.getEstimatedModuleSize() - average);
      }
      return totalDeviation <= 0.05 * totalModuleSize;
    }
    /**
     * @return the 3 best {@link FinderPattern}s from our list of candidates. The "best" are
     *         those that have been detected at least {@link #CENTER_QUORUM} times, and whose module
     *         size differs from the average among those patterns the least
     * @throws NotFoundException if 3 such finder patterns do not exist
     */
    selectBestPatterns() {
      const startSize = this.possibleCenters.length;
      if (startSize < 3) {
        throw new NotFoundException();
      }
      const possibleCenters = this.possibleCenters;
      let average;
      if (startSize > 3) {
        let totalModuleSize = 0;
        let square = 0;
        for (const center of this.possibleCenters) {
          const size = center.getEstimatedModuleSize();
          totalModuleSize += size;
          square += size * size;
        }
        average = totalModuleSize / startSize;
        let stdDev = Math.sqrt(square / startSize - average * average);
        possibleCenters.sort(
          /**
           * <p>Orders by furthest from average</p>
           */
          // FurthestFromAverageComparator implements Comparator<FinderPattern>
          (center1, center2) => {
            const dA = Math.abs(center2.getEstimatedModuleSize() - average);
            const dB = Math.abs(center1.getEstimatedModuleSize() - average);
            return dA < dB ? -1 : dA > dB ? 1 : 0;
          }
        );
        const limit = Math.max(0.2 * average, stdDev);
        for (let i = 0; i < possibleCenters.length && possibleCenters.length > 3; i++) {
          const pattern = possibleCenters[i];
          if (Math.abs(pattern.getEstimatedModuleSize() - average) > limit) {
            possibleCenters.splice(i, 1);
            i--;
          }
        }
      }
      if (possibleCenters.length > 3) {
        let totalModuleSize = 0;
        for (const possibleCenter of possibleCenters) {
          totalModuleSize += possibleCenter.getEstimatedModuleSize();
        }
        average = totalModuleSize / possibleCenters.length;
        possibleCenters.sort(
          /**
           * <p>Orders by {@link FinderPattern#getCount()}, descending.</p>
           */
          // CenterComparator implements Comparator<FinderPattern>
          (center1, center2) => {
            if (center2.getCount() === center1.getCount()) {
              const dA = Math.abs(center2.getEstimatedModuleSize() - average);
              const dB = Math.abs(center1.getEstimatedModuleSize() - average);
              return dA < dB ? 1 : dA > dB ? -1 : 0;
            } else {
              return center2.getCount() - center1.getCount();
            }
          }
        );
        possibleCenters.splice(3);
      }
      return [
        possibleCenters[0],
        possibleCenters[1],
        possibleCenters[2]
      ];
    }
  };
  FinderPatternFinder.CENTER_QUORUM = 2;
  FinderPatternFinder.MIN_SKIP = 3;
  FinderPatternFinder.MAX_MODULES = 57;

  // node_modules/@zxing/library/es2015/core/qrcode/detector/Detector.js
  var Detector = class _Detector {
    constructor(image) {
      this.image = image;
    }
    getImage() {
      return this.image;
    }
    getResultPointCallback() {
      return this.resultPointCallback;
    }
    /**
     * <p>Detects a QR Code in an image.</p>
     *
     * @return {@link DetectorResult} encapsulating results of detecting a QR Code
     * @throws NotFoundException if QR Code cannot be found
     * @throws FormatException if a QR Code cannot be decoded
     */
    // public detect(): DetectorResult /*throws NotFoundException, FormatException*/ {
    //   return detect(null)
    // }
    /**
     * <p>Detects a QR Code in an image.</p>
     *
     * @param hints optional hints to detector
     * @return {@link DetectorResult} encapsulating results of detecting a QR Code
     * @throws NotFoundException if QR Code cannot be found
     * @throws FormatException if a QR Code cannot be decoded
     */
    detect(hints) {
      this.resultPointCallback = hints === null || hints === void 0 ? null : (
        /*(ResultPointCallback) */
        hints.get(DecodeHintType_default.NEED_RESULT_POINT_CALLBACK)
      );
      const finder = new FinderPatternFinder(this.image, this.resultPointCallback);
      const info = finder.find(hints);
      return this.processFinderPatternInfo(info);
    }
    processFinderPatternInfo(info) {
      const topLeft = info.getTopLeft();
      const topRight = info.getTopRight();
      const bottomLeft = info.getBottomLeft();
      const moduleSize = this.calculateModuleSize(topLeft, topRight, bottomLeft);
      if (moduleSize < 1) {
        throw new NotFoundException("No pattern found in proccess finder.");
      }
      const dimension = _Detector.computeDimension(topLeft, topRight, bottomLeft, moduleSize);
      const provisionalVersion = Version.getProvisionalVersionForDimension(dimension);
      const modulesBetweenFPCenters = provisionalVersion.getDimensionForVersion() - 7;
      let alignmentPattern = null;
      if (provisionalVersion.getAlignmentPatternCenters().length > 0) {
        const bottomRightX = topRight.getX() - topLeft.getX() + bottomLeft.getX();
        const bottomRightY = topRight.getY() - topLeft.getY() + bottomLeft.getY();
        const correctionToTopLeft = 1 - 3 / modulesBetweenFPCenters;
        const estAlignmentX = (
          /*(int) */
          Math.floor(topLeft.getX() + correctionToTopLeft * (bottomRightX - topLeft.getX()))
        );
        const estAlignmentY = (
          /*(int) */
          Math.floor(topLeft.getY() + correctionToTopLeft * (bottomRightY - topLeft.getY()))
        );
        for (let i = 4; i <= 16; i <<= 1) {
          try {
            alignmentPattern = this.findAlignmentInRegion(moduleSize, estAlignmentX, estAlignmentY, i);
            break;
          } catch (re) {
            if (!(re instanceof NotFoundException)) {
              throw re;
            }
          }
        }
      }
      const transform = _Detector.createTransform(topLeft, topRight, bottomLeft, alignmentPattern, dimension);
      const bits = _Detector.sampleGrid(this.image, transform, dimension);
      let points;
      if (alignmentPattern === null) {
        points = [bottomLeft, topLeft, topRight];
      } else {
        points = [bottomLeft, topLeft, topRight, alignmentPattern];
      }
      return new DetectorResult(bits, points);
    }
    static createTransform(topLeft, topRight, bottomLeft, alignmentPattern, dimension) {
      const dimMinusThree = dimension - 3.5;
      let bottomRightX;
      let bottomRightY;
      let sourceBottomRightX;
      let sourceBottomRightY;
      if (alignmentPattern !== null) {
        bottomRightX = alignmentPattern.getX();
        bottomRightY = alignmentPattern.getY();
        sourceBottomRightX = dimMinusThree - 3;
        sourceBottomRightY = sourceBottomRightX;
      } else {
        bottomRightX = topRight.getX() - topLeft.getX() + bottomLeft.getX();
        bottomRightY = topRight.getY() - topLeft.getY() + bottomLeft.getY();
        sourceBottomRightX = dimMinusThree;
        sourceBottomRightY = dimMinusThree;
      }
      return PerspectiveTransform.quadrilateralToQuadrilateral(3.5, 3.5, dimMinusThree, 3.5, sourceBottomRightX, sourceBottomRightY, 3.5, dimMinusThree, topLeft.getX(), topLeft.getY(), topRight.getX(), topRight.getY(), bottomRightX, bottomRightY, bottomLeft.getX(), bottomLeft.getY());
    }
    static sampleGrid(image, transform, dimension) {
      const sampler = GridSamplerInstance.getInstance();
      return sampler.sampleGridWithTransform(image, dimension, dimension, transform);
    }
    /**
     * <p>Computes the dimension (number of modules on a size) of the QR Code based on the position
     * of the finder patterns and estimated module size.</p>
     */
    static computeDimension(topLeft, topRight, bottomLeft, moduleSize) {
      const tltrCentersDimension = MathUtils.round(ResultPoint.distance(topLeft, topRight) / moduleSize);
      const tlblCentersDimension = MathUtils.round(ResultPoint.distance(topLeft, bottomLeft) / moduleSize);
      let dimension = Math.floor((tltrCentersDimension + tlblCentersDimension) / 2) + 7;
      switch (dimension & 3) {
        // mod 4
        case 0:
          dimension++;
          break;
        // 1? do nothing
        case 2:
          dimension--;
          break;
        case 3:
          throw new NotFoundException("Dimensions could be not found.");
      }
      return dimension;
    }
    /**
     * <p>Computes an average estimated module size based on estimated derived from the positions
     * of the three finder patterns.</p>
     *
     * @param topLeft detected top-left finder pattern center
     * @param topRight detected top-right finder pattern center
     * @param bottomLeft detected bottom-left finder pattern center
     * @return estimated module size
     */
    calculateModuleSize(topLeft, topRight, bottomLeft) {
      return (this.calculateModuleSizeOneWay(topLeft, topRight) + this.calculateModuleSizeOneWay(topLeft, bottomLeft)) / 2;
    }
    /**
     * <p>Estimates module size based on two finder patterns -- it uses
     * {@link #sizeOfBlackWhiteBlackRunBothWays(int, int, int, int)} to figure the
     * width of each, measuring along the axis between their centers.</p>
     */
    calculateModuleSizeOneWay(pattern, otherPattern) {
      const moduleSizeEst1 = this.sizeOfBlackWhiteBlackRunBothWays(
        /*(int) */
        Math.floor(pattern.getX()),
        /*(int) */
        Math.floor(pattern.getY()),
        /*(int) */
        Math.floor(otherPattern.getX()),
        /*(int) */
        Math.floor(otherPattern.getY())
      );
      const moduleSizeEst2 = this.sizeOfBlackWhiteBlackRunBothWays(
        /*(int) */
        Math.floor(otherPattern.getX()),
        /*(int) */
        Math.floor(otherPattern.getY()),
        /*(int) */
        Math.floor(pattern.getX()),
        /*(int) */
        Math.floor(pattern.getY())
      );
      if (isNaN(moduleSizeEst1)) {
        return moduleSizeEst2 / 7;
      }
      if (isNaN(moduleSizeEst2)) {
        return moduleSizeEst1 / 7;
      }
      return (moduleSizeEst1 + moduleSizeEst2) / 14;
    }
    /**
     * See {@link #sizeOfBlackWhiteBlackRun(int, int, int, int)}; computes the total width of
     * a finder pattern by looking for a black-white-black run from the center in the direction
     * of another point (another finder pattern center), and in the opposite direction too.
     */
    sizeOfBlackWhiteBlackRunBothWays(fromX, fromY, toX, toY) {
      let result = this.sizeOfBlackWhiteBlackRun(fromX, fromY, toX, toY);
      let scale = 1;
      let otherToX = fromX - (toX - fromX);
      if (otherToX < 0) {
        scale = fromX / /*(float) */
        (fromX - otherToX);
        otherToX = 0;
      } else if (otherToX >= this.image.getWidth()) {
        scale = (this.image.getWidth() - 1 - fromX) / /*(float) */
        (otherToX - fromX);
        otherToX = this.image.getWidth() - 1;
      }
      let otherToY = (
        /*(int) */
        Math.floor(fromY - (toY - fromY) * scale)
      );
      scale = 1;
      if (otherToY < 0) {
        scale = fromY / /*(float) */
        (fromY - otherToY);
        otherToY = 0;
      } else if (otherToY >= this.image.getHeight()) {
        scale = (this.image.getHeight() - 1 - fromY) / /*(float) */
        (otherToY - fromY);
        otherToY = this.image.getHeight() - 1;
      }
      otherToX = /*(int) */
      Math.floor(fromX + (otherToX - fromX) * scale);
      result += this.sizeOfBlackWhiteBlackRun(fromX, fromY, otherToX, otherToY);
      return result - 1;
    }
    /**
     * <p>This method traces a line from a point in the image, in the direction towards another point.
     * It begins in a black region, and keeps going until it finds white, then black, then white again.
     * It reports the distance from the start to this point.</p>
     *
     * <p>This is used when figuring out how wide a finder pattern is, when the finder pattern
     * may be skewed or rotated.</p>
     */
    sizeOfBlackWhiteBlackRun(fromX, fromY, toX, toY) {
      const steep = Math.abs(toY - fromY) > Math.abs(toX - fromX);
      if (steep) {
        let temp = fromX;
        fromX = fromY;
        fromY = temp;
        temp = toX;
        toX = toY;
        toY = temp;
      }
      const dx = Math.abs(toX - fromX);
      const dy = Math.abs(toY - fromY);
      let error = -dx / 2;
      const xstep = fromX < toX ? 1 : -1;
      const ystep = fromY < toY ? 1 : -1;
      let state = 0;
      const xLimit = toX + xstep;
      for (let x = fromX, y = fromY; x !== xLimit; x += xstep) {
        const realX = steep ? y : x;
        const realY = steep ? x : y;
        if (state === 1 === this.image.get(realX, realY)) {
          if (state === 2) {
            return MathUtils.distance(x, y, fromX, fromY);
          }
          state++;
        }
        error += dy;
        if (error > 0) {
          if (y === toY) {
            break;
          }
          y += ystep;
          error -= dx;
        }
      }
      if (state === 2) {
        return MathUtils.distance(toX + xstep, toY, fromX, fromY);
      }
      return NaN;
    }
    /**
     * <p>Attempts to locate an alignment pattern in a limited region of the image, which is
     * guessed to contain it. This method uses {@link AlignmentPattern}.</p>
     *
     * @param overallEstModuleSize estimated module size so far
     * @param estAlignmentX x coordinate of center of area probably containing alignment pattern
     * @param estAlignmentY y coordinate of above
     * @param allowanceFactor number of pixels in all directions to search from the center
     * @return {@link AlignmentPattern} if found, or null otherwise
     * @throws NotFoundException if an unexpected error occurs during detection
     */
    findAlignmentInRegion(overallEstModuleSize, estAlignmentX, estAlignmentY, allowanceFactor) {
      const allowance = (
        /*(int) */
        Math.floor(allowanceFactor * overallEstModuleSize)
      );
      const alignmentAreaLeftX = Math.max(0, estAlignmentX - allowance);
      const alignmentAreaRightX = Math.min(this.image.getWidth() - 1, estAlignmentX + allowance);
      if (alignmentAreaRightX - alignmentAreaLeftX < overallEstModuleSize * 3) {
        throw new NotFoundException("Alignment top exceeds estimated module size.");
      }
      const alignmentAreaTopY = Math.max(0, estAlignmentY - allowance);
      const alignmentAreaBottomY = Math.min(this.image.getHeight() - 1, estAlignmentY + allowance);
      if (alignmentAreaBottomY - alignmentAreaTopY < overallEstModuleSize * 3) {
        throw new NotFoundException("Alignment bottom exceeds estimated module size.");
      }
      const alignmentFinder = new AlignmentPatternFinder(this.image, alignmentAreaLeftX, alignmentAreaTopY, alignmentAreaRightX - alignmentAreaLeftX, alignmentAreaBottomY - alignmentAreaTopY, overallEstModuleSize, this.resultPointCallback);
      return alignmentFinder.find();
    }
  };

  // node_modules/@zxing/library/es2015/core/qrcode/QRCodeReader.js
  var QRCodeReader = class _QRCodeReader {
    constructor() {
      this.decoder = new Decoder();
    }
    getDecoder() {
      return this.decoder;
    }
    /**
     * Locates and decodes a QR code in an image.
     *
     * @return a representing: string the content encoded by the QR code
     * @throws NotFoundException if a QR code cannot be found
     * @throws FormatException if a QR code cannot be decoded
     * @throws ChecksumException if error correction fails
     */
    /*@Override*/
    // public decode(image: BinaryBitmap): Result /*throws NotFoundException, ChecksumException, FormatException */ {
    //   return this.decode(image, null)
    // }
    /*@Override*/
    decode(image, hints) {
      let decoderResult;
      let points;
      if (hints !== void 0 && hints !== null && void 0 !== hints.get(DecodeHintType_default.PURE_BARCODE)) {
        const bits = _QRCodeReader.extractPureBits(image.getBlackMatrix());
        decoderResult = this.decoder.decodeBitMatrix(bits, hints);
        points = _QRCodeReader.NO_POINTS;
      } else {
        const detectorResult = new Detector(image.getBlackMatrix()).detect(hints);
        decoderResult = this.decoder.decodeBitMatrix(detectorResult.getBits(), hints);
        points = detectorResult.getPoints();
      }
      if (decoderResult.getOther() instanceof QRCodeDecoderMetaData) {
        decoderResult.getOther().applyMirroredCorrection(points);
      }
      const result = new Result(decoderResult.getText(), decoderResult.getRawBytes(), void 0, points, BarcodeFormat_default.QR_CODE, void 0);
      const byteSegments = decoderResult.getByteSegments();
      if (byteSegments !== null) {
        result.putMetadata(ResultMetadataType_default.BYTE_SEGMENTS, byteSegments);
      }
      const ecLevel = decoderResult.getECLevel();
      if (ecLevel !== null) {
        result.putMetadata(ResultMetadataType_default.ERROR_CORRECTION_LEVEL, ecLevel);
      }
      if (decoderResult.hasStructuredAppend()) {
        result.putMetadata(ResultMetadataType_default.STRUCTURED_APPEND_SEQUENCE, decoderResult.getStructuredAppendSequenceNumber());
        result.putMetadata(ResultMetadataType_default.STRUCTURED_APPEND_PARITY, decoderResult.getStructuredAppendParity());
      }
      return result;
    }
    /*@Override*/
    reset() {
    }
    /**
     * This method detects a code in a "pure" image -- that is, pure monochrome image
     * which contains only an unrotated, unskewed, image of a code, with some white border
     * around it. This is a specialized method that works exceptionally fast in this special
     * case.
     *
     * @see com.google.zxing.datamatrix.DataMatrixReader#extractPureBits(BitMatrix)
     */
    static extractPureBits(image) {
      const leftTopBlack = image.getTopLeftOnBit();
      const rightBottomBlack = image.getBottomRightOnBit();
      if (leftTopBlack === null || rightBottomBlack === null) {
        throw new NotFoundException();
      }
      const moduleSize = this.moduleSize(leftTopBlack, image);
      let top = leftTopBlack[1];
      let bottom = rightBottomBlack[1];
      let left = leftTopBlack[0];
      let right = rightBottomBlack[0];
      if (left >= right || top >= bottom) {
        throw new NotFoundException();
      }
      if (bottom - top !== right - left) {
        right = left + (bottom - top);
        if (right >= image.getWidth()) {
          throw new NotFoundException();
        }
      }
      const matrixWidth = Math.round((right - left + 1) / moduleSize);
      const matrixHeight = Math.round((bottom - top + 1) / moduleSize);
      if (matrixWidth <= 0 || matrixHeight <= 0) {
        throw new NotFoundException();
      }
      if (matrixHeight !== matrixWidth) {
        throw new NotFoundException();
      }
      const nudge = (
        /*(int) */
        Math.floor(moduleSize / 2)
      );
      top += nudge;
      left += nudge;
      const nudgedTooFarRight = left + /*(int) */
      Math.floor((matrixWidth - 1) * moduleSize) - right;
      if (nudgedTooFarRight > 0) {
        if (nudgedTooFarRight > nudge) {
          throw new NotFoundException();
        }
        left -= nudgedTooFarRight;
      }
      const nudgedTooFarDown = top + /*(int) */
      Math.floor((matrixHeight - 1) * moduleSize) - bottom;
      if (nudgedTooFarDown > 0) {
        if (nudgedTooFarDown > nudge) {
          throw new NotFoundException();
        }
        top -= nudgedTooFarDown;
      }
      const bits = new BitMatrix(matrixWidth, matrixHeight);
      for (let y = 0; y < matrixHeight; y++) {
        const iOffset = top + /*(int) */
        Math.floor(y * moduleSize);
        for (let x = 0; x < matrixWidth; x++) {
          if (image.get(left + /*(int) */
          Math.floor(x * moduleSize), iOffset)) {
            bits.set(x, y);
          }
        }
      }
      return bits;
    }
    static moduleSize(leftTopBlack, image) {
      const height = image.getHeight();
      const width = image.getWidth();
      let x = leftTopBlack[0];
      let y = leftTopBlack[1];
      let inBlack = true;
      let transitions = 0;
      while (x < width && y < height) {
        if (inBlack !== image.get(x, y)) {
          if (++transitions === 5) {
            break;
          }
          inBlack = !inBlack;
        }
        x++;
        y++;
      }
      if (x === width || y === height) {
        throw new NotFoundException();
      }
      return (x - leftTopBlack[0]) / 7;
    }
  };
  QRCodeReader.NO_POINTS = new Array();

  // node_modules/@zxing/library/es2015/core/oned/OneDReader.js
  var OneDReader = class _OneDReader {
    /*
    @Override
    public Result decode(BinaryBitmap image) throws NotFoundException, FormatException {
      return decode(image, null);
    }
    */
    // Note that we don't try rotation without the try harder flag, even if rotation was supported.
    // @Override
    decode(image, hints) {
      try {
        return this.doDecode(image, hints);
      } catch (nfe) {
        const tryHarder = hints && hints.get(DecodeHintType_default.TRY_HARDER) === true;
        if (tryHarder && image.isRotateSupported()) {
          const rotatedImage = image.rotateCounterClockwise();
          const result = this.doDecode(rotatedImage, hints);
          const metadata = result.getResultMetadata();
          let orientation = 270;
          if (metadata !== null && metadata.get(ResultMetadataType_default.ORIENTATION) === true) {
            orientation = orientation + metadata.get(ResultMetadataType_default.ORIENTATION) % 360;
          }
          result.putMetadata(ResultMetadataType_default.ORIENTATION, orientation);
          const points = result.getResultPoints();
          if (points !== null) {
            const height = rotatedImage.getHeight();
            for (let i = 0; i < points.length; i++) {
              points[i] = new ResultPoint(height - points[i].getY() - 1, points[i].getX());
            }
          }
          return result;
        } else {
          throw new NotFoundException();
        }
      }
    }
    // @Override
    reset() {
    }
    /**
     * We're going to examine rows from the middle outward, searching alternately above and below the
     * middle, and farther out each time. rowStep is the number of rows between each successive
     * attempt above and below the middle. So we'd scan row middle, then middle - rowStep, then
     * middle + rowStep, then middle - (2 * rowStep), etc.
     * rowStep is bigger as the image is taller, but is always at least 1. We've somewhat arbitrarily
     * decided that moving up and down by about 1/16 of the image is pretty good; we try more of the
     * image if "trying harder".
     *
     * @param image The image to decode
     * @param hints Any hints that were requested
     * @return The contents of the decoded barcode
     * @throws NotFoundException Any spontaneous errors which occur
     */
    doDecode(image, hints) {
      const width = image.getWidth();
      const height = image.getHeight();
      let row = new BitArray(width);
      const tryHarder = hints && hints.get(DecodeHintType_default.TRY_HARDER) === true;
      const rowStep = Math.max(1, height >> (tryHarder ? 8 : 5));
      let maxLines;
      if (tryHarder) {
        maxLines = height;
      } else {
        maxLines = 15;
      }
      const middle = Math.trunc(height / 2);
      for (let x = 0; x < maxLines; x++) {
        const rowStepsAboveOrBelow = Math.trunc((x + 1) / 2);
        const isAbove = (x & 1) === 0;
        const rowNumber = middle + rowStep * (isAbove ? rowStepsAboveOrBelow : -rowStepsAboveOrBelow);
        if (rowNumber < 0 || rowNumber >= height) {
          break;
        }
        try {
          row = image.getBlackRow(rowNumber, row);
        } catch (ignored) {
          continue;
        }
        for (let attempt = 0; attempt < 2; attempt++) {
          if (attempt === 1) {
            row.reverse();
            if (hints && hints.get(DecodeHintType_default.NEED_RESULT_POINT_CALLBACK) === true) {
              const newHints = /* @__PURE__ */ new Map();
              hints.forEach((hint, key) => newHints.set(key, hint));
              newHints.delete(DecodeHintType_default.NEED_RESULT_POINT_CALLBACK);
              hints = newHints;
            }
          }
          try {
            const result = this.decodeRow(rowNumber, row, hints);
            if (attempt === 1) {
              result.putMetadata(ResultMetadataType_default.ORIENTATION, 180);
              const points = result.getResultPoints();
              if (points !== null) {
                points[0] = new ResultPoint(width - points[0].getX() - 1, points[0].getY());
                points[1] = new ResultPoint(width - points[1].getX() - 1, points[1].getY());
              }
            }
            return result;
          } catch (re) {
          }
        }
      }
      throw new NotFoundException();
    }
    /**
     * Records the size of successive runs of white and black pixels in a row, starting at a given point.
     * The values are recorded in the given array, and the number of runs recorded is equal to the size
     * of the array. If the row starts on a white pixel at the given start point, then the first count
     * recorded is the run of white pixels starting from that point; likewise it is the count of a run
     * of black pixels if the row begin on a black pixels at that point.
     *
     * @param row row to count from
     * @param start offset into row to start at
     * @param counters array into which to record counts
     * @throws NotFoundException if counters cannot be filled entirely from row before running out
     *  of pixels
     */
    static recordPattern(row, start, counters) {
      const numCounters = counters.length;
      for (let index = 0; index < numCounters; index++)
        counters[index] = 0;
      const end = row.getSize();
      if (start >= end) {
        throw new NotFoundException();
      }
      let isWhite = !row.get(start);
      let counterPosition = 0;
      let i = start;
      while (i < end) {
        if (row.get(i) !== isWhite) {
          counters[counterPosition]++;
        } else {
          if (++counterPosition === numCounters) {
            break;
          } else {
            counters[counterPosition] = 1;
            isWhite = !isWhite;
          }
        }
        i++;
      }
      if (!(counterPosition === numCounters || counterPosition === numCounters - 1 && i === end)) {
        throw new NotFoundException();
      }
    }
    static recordPatternInReverse(row, start, counters) {
      let numTransitionsLeft = counters.length;
      let last = row.get(start);
      while (start > 0 && numTransitionsLeft >= 0) {
        if (row.get(--start) !== last) {
          numTransitionsLeft--;
          last = !last;
        }
      }
      if (numTransitionsLeft >= 0) {
        throw new NotFoundException();
      }
      _OneDReader.recordPattern(row, start + 1, counters);
    }
    /**
     * Determines how closely a set of observed counts of runs of black/white values matches a given
     * target pattern. This is reported as the ratio of the total variance from the expected pattern
     * proportions across all pattern elements, to the length of the pattern.
     *
     * @param counters observed counters
     * @param pattern expected pattern
     * @param maxIndividualVariance The most any counter can differ before we give up
     * @return ratio of total variance between counters and pattern compared to total pattern size
     */
    static patternMatchVariance(counters, pattern, maxIndividualVariance) {
      const numCounters = counters.length;
      let total = 0;
      let patternLength = 0;
      for (let i = 0; i < numCounters; i++) {
        total += counters[i];
        patternLength += pattern[i];
      }
      if (total < patternLength) {
        return Number.POSITIVE_INFINITY;
      }
      const unitBarWidth = total / patternLength;
      maxIndividualVariance *= unitBarWidth;
      let totalVariance = 0;
      for (let x = 0; x < numCounters; x++) {
        const counter = counters[x];
        const scaledPattern = pattern[x] * unitBarWidth;
        const variance = counter > scaledPattern ? counter - scaledPattern : scaledPattern - counter;
        if (variance > maxIndividualVariance) {
          return Number.POSITIVE_INFINITY;
        }
        totalVariance += variance;
      }
      return totalVariance / total;
    }
  };

  // node_modules/@zxing/library/es2015/core/oned/Code128Reader.js
  var Code128Reader = class _Code128Reader extends OneDReader {
    static findStartPattern(row) {
      const width = row.getSize();
      const rowOffset = row.getNextSet(0);
      let counterPosition = 0;
      let counters = Int32Array.from([0, 0, 0, 0, 0, 0]);
      let patternStart = rowOffset;
      let isWhite = false;
      const patternLength = 6;
      for (let i = rowOffset; i < width; i++) {
        if (row.get(i) !== isWhite) {
          counters[counterPosition]++;
        } else {
          if (counterPosition === patternLength - 1) {
            let bestVariance = _Code128Reader.MAX_AVG_VARIANCE;
            let bestMatch = -1;
            for (let startCode = _Code128Reader.CODE_START_A; startCode <= _Code128Reader.CODE_START_C; startCode++) {
              const variance = OneDReader.patternMatchVariance(counters, _Code128Reader.CODE_PATTERNS[startCode], _Code128Reader.MAX_INDIVIDUAL_VARIANCE);
              if (variance < bestVariance) {
                bestVariance = variance;
                bestMatch = startCode;
              }
            }
            if (bestMatch >= 0 && row.isRange(Math.max(0, patternStart - (i - patternStart) / 2), patternStart, false)) {
              return Int32Array.from([patternStart, i, bestMatch]);
            }
            patternStart += counters[0] + counters[1];
            counters = counters.slice(2, counters.length);
            counters[counterPosition - 1] = 0;
            counters[counterPosition] = 0;
            counterPosition--;
          } else {
            counterPosition++;
          }
          counters[counterPosition] = 1;
          isWhite = !isWhite;
        }
      }
      throw new NotFoundException();
    }
    static decodeCode(row, counters, rowOffset) {
      OneDReader.recordPattern(row, rowOffset, counters);
      let bestVariance = _Code128Reader.MAX_AVG_VARIANCE;
      let bestMatch = -1;
      for (let d = 0; d < _Code128Reader.CODE_PATTERNS.length; d++) {
        const pattern = _Code128Reader.CODE_PATTERNS[d];
        const variance = this.patternMatchVariance(counters, pattern, _Code128Reader.MAX_INDIVIDUAL_VARIANCE);
        if (variance < bestVariance) {
          bestVariance = variance;
          bestMatch = d;
        }
      }
      if (bestMatch >= 0) {
        return bestMatch;
      } else {
        throw new NotFoundException();
      }
    }
    decodeRow(rowNumber, row, hints) {
      const convertFNC1 = hints && hints.get(DecodeHintType_default.ASSUME_GS1) === true;
      const startPatternInfo = _Code128Reader.findStartPattern(row);
      const startCode = startPatternInfo[2];
      let currentRawCodesIndex = 0;
      const rawCodes = new Uint8Array(20);
      rawCodes[currentRawCodesIndex++] = startCode;
      let codeSet;
      switch (startCode) {
        case _Code128Reader.CODE_START_A:
          codeSet = _Code128Reader.CODE_CODE_A;
          break;
        case _Code128Reader.CODE_START_B:
          codeSet = _Code128Reader.CODE_CODE_B;
          break;
        case _Code128Reader.CODE_START_C:
          codeSet = _Code128Reader.CODE_CODE_C;
          break;
        default:
          throw new FormatException();
      }
      let done = false;
      let isNextShifted = false;
      let result = "";
      let lastStart = startPatternInfo[0];
      let nextStart = startPatternInfo[1];
      const counters = Int32Array.from([0, 0, 0, 0, 0, 0]);
      let lastCode = 0;
      let code = 0;
      let checksumTotal = startCode;
      let multiplier = 0;
      let lastCharacterWasPrintable = true;
      let upperMode = false;
      let shiftUpperMode = false;
      while (!done) {
        const unshift = isNextShifted;
        isNextShifted = false;
        lastCode = code;
        code = _Code128Reader.decodeCode(row, counters, nextStart);
        rawCodes[currentRawCodesIndex++] = code;
        if (code !== _Code128Reader.CODE_STOP) {
          lastCharacterWasPrintable = true;
        }
        if (code !== _Code128Reader.CODE_STOP) {
          multiplier++;
          checksumTotal += multiplier * code;
        }
        lastStart = nextStart;
        nextStart += counters.reduce((previous, current) => previous + current, 0);
        switch (code) {
          case _Code128Reader.CODE_START_A:
          case _Code128Reader.CODE_START_B:
          case _Code128Reader.CODE_START_C:
            throw new FormatException();
        }
        switch (codeSet) {
          case _Code128Reader.CODE_CODE_A:
            if (code < 64) {
              if (shiftUpperMode === upperMode) {
                result += String.fromCharCode(" ".charCodeAt(0) + code);
              } else {
                result += String.fromCharCode(" ".charCodeAt(0) + code + 128);
              }
              shiftUpperMode = false;
            } else if (code < 96) {
              if (shiftUpperMode === upperMode) {
                result += String.fromCharCode(code - 64);
              } else {
                result += String.fromCharCode(code + 64);
              }
              shiftUpperMode = false;
            } else {
              if (code !== _Code128Reader.CODE_STOP) {
                lastCharacterWasPrintable = false;
              }
              switch (code) {
                case _Code128Reader.CODE_FNC_1:
                  if (convertFNC1) {
                    if (result.length === 0) {
                      result += "]C1";
                    } else {
                      result += String.fromCharCode(29);
                    }
                  }
                  break;
                case _Code128Reader.CODE_FNC_2:
                case _Code128Reader.CODE_FNC_3:
                  break;
                case _Code128Reader.CODE_FNC_4_A:
                  if (!upperMode && shiftUpperMode) {
                    upperMode = true;
                    shiftUpperMode = false;
                  } else if (upperMode && shiftUpperMode) {
                    upperMode = false;
                    shiftUpperMode = false;
                  } else {
                    shiftUpperMode = true;
                  }
                  break;
                case _Code128Reader.CODE_SHIFT:
                  isNextShifted = true;
                  codeSet = _Code128Reader.CODE_CODE_B;
                  break;
                case _Code128Reader.CODE_CODE_B:
                  codeSet = _Code128Reader.CODE_CODE_B;
                  break;
                case _Code128Reader.CODE_CODE_C:
                  codeSet = _Code128Reader.CODE_CODE_C;
                  break;
                case _Code128Reader.CODE_STOP:
                  done = true;
                  break;
              }
            }
            break;
          case _Code128Reader.CODE_CODE_B:
            if (code < 96) {
              if (shiftUpperMode === upperMode) {
                result += String.fromCharCode(" ".charCodeAt(0) + code);
              } else {
                result += String.fromCharCode(" ".charCodeAt(0) + code + 128);
              }
              shiftUpperMode = false;
            } else {
              if (code !== _Code128Reader.CODE_STOP) {
                lastCharacterWasPrintable = false;
              }
              switch (code) {
                case _Code128Reader.CODE_FNC_1:
                  if (convertFNC1) {
                    if (result.length === 0) {
                      result += "]C1";
                    } else {
                      result += String.fromCharCode(29);
                    }
                  }
                  break;
                case _Code128Reader.CODE_FNC_2:
                case _Code128Reader.CODE_FNC_3:
                  break;
                case _Code128Reader.CODE_FNC_4_B:
                  if (!upperMode && shiftUpperMode) {
                    upperMode = true;
                    shiftUpperMode = false;
                  } else if (upperMode && shiftUpperMode) {
                    upperMode = false;
                    shiftUpperMode = false;
                  } else {
                    shiftUpperMode = true;
                  }
                  break;
                case _Code128Reader.CODE_SHIFT:
                  isNextShifted = true;
                  codeSet = _Code128Reader.CODE_CODE_A;
                  break;
                case _Code128Reader.CODE_CODE_A:
                  codeSet = _Code128Reader.CODE_CODE_A;
                  break;
                case _Code128Reader.CODE_CODE_C:
                  codeSet = _Code128Reader.CODE_CODE_C;
                  break;
                case _Code128Reader.CODE_STOP:
                  done = true;
                  break;
              }
            }
            break;
          case _Code128Reader.CODE_CODE_C:
            if (code < 100) {
              if (code < 10) {
                result += "0";
              }
              result += code;
            } else {
              if (code !== _Code128Reader.CODE_STOP) {
                lastCharacterWasPrintable = false;
              }
              switch (code) {
                case _Code128Reader.CODE_FNC_1:
                  if (convertFNC1) {
                    if (result.length === 0) {
                      result += "]C1";
                    } else {
                      result += String.fromCharCode(29);
                    }
                  }
                  break;
                case _Code128Reader.CODE_CODE_A:
                  codeSet = _Code128Reader.CODE_CODE_A;
                  break;
                case _Code128Reader.CODE_CODE_B:
                  codeSet = _Code128Reader.CODE_CODE_B;
                  break;
                case _Code128Reader.CODE_STOP:
                  done = true;
                  break;
              }
            }
            break;
        }
        if (unshift) {
          codeSet = codeSet === _Code128Reader.CODE_CODE_A ? _Code128Reader.CODE_CODE_B : _Code128Reader.CODE_CODE_A;
        }
      }
      const lastPatternSize = nextStart - lastStart;
      nextStart = row.getNextUnset(nextStart);
      if (!row.isRange(nextStart, Math.min(row.getSize(), nextStart + (nextStart - lastStart) / 2), false)) {
        throw new NotFoundException();
      }
      checksumTotal -= multiplier * lastCode;
      if (checksumTotal % 103 !== lastCode) {
        throw new ChecksumException();
      }
      const resultLength = result.length;
      if (resultLength === 0) {
        throw new NotFoundException();
      }
      if (resultLength > 0 && lastCharacterWasPrintable) {
        if (codeSet === _Code128Reader.CODE_CODE_C) {
          result = result.substring(0, resultLength - 2);
        } else {
          result = result.substring(0, resultLength - 1);
        }
      }
      const left = (startPatternInfo[1] + startPatternInfo[0]) / 2;
      const right = lastStart + lastPatternSize / 2;
      const rawCodesSize = rawCodes.length;
      const rawBytes = new Uint8Array(rawCodesSize);
      for (let i = 0; i < rawCodesSize; i++) {
        rawBytes[i] = rawCodes[i];
      }
      const points = [new ResultPoint(left, rowNumber), new ResultPoint(right, rowNumber)];
      return new Result(result, rawBytes, 0, points, BarcodeFormat_default.CODE_128, (/* @__PURE__ */ new Date()).getTime());
    }
  };
  Code128Reader.CODE_PATTERNS = [
    Int32Array.from([2, 1, 2, 2, 2, 2]),
    Int32Array.from([2, 2, 2, 1, 2, 2]),
    Int32Array.from([2, 2, 2, 2, 2, 1]),
    Int32Array.from([1, 2, 1, 2, 2, 3]),
    Int32Array.from([1, 2, 1, 3, 2, 2]),
    Int32Array.from([1, 3, 1, 2, 2, 2]),
    Int32Array.from([1, 2, 2, 2, 1, 3]),
    Int32Array.from([1, 2, 2, 3, 1, 2]),
    Int32Array.from([1, 3, 2, 2, 1, 2]),
    Int32Array.from([2, 2, 1, 2, 1, 3]),
    Int32Array.from([2, 2, 1, 3, 1, 2]),
    Int32Array.from([2, 3, 1, 2, 1, 2]),
    Int32Array.from([1, 1, 2, 2, 3, 2]),
    Int32Array.from([1, 2, 2, 1, 3, 2]),
    Int32Array.from([1, 2, 2, 2, 3, 1]),
    Int32Array.from([1, 1, 3, 2, 2, 2]),
    Int32Array.from([1, 2, 3, 1, 2, 2]),
    Int32Array.from([1, 2, 3, 2, 2, 1]),
    Int32Array.from([2, 2, 3, 2, 1, 1]),
    Int32Array.from([2, 2, 1, 1, 3, 2]),
    Int32Array.from([2, 2, 1, 2, 3, 1]),
    Int32Array.from([2, 1, 3, 2, 1, 2]),
    Int32Array.from([2, 2, 3, 1, 1, 2]),
    Int32Array.from([3, 1, 2, 1, 3, 1]),
    Int32Array.from([3, 1, 1, 2, 2, 2]),
    Int32Array.from([3, 2, 1, 1, 2, 2]),
    Int32Array.from([3, 2, 1, 2, 2, 1]),
    Int32Array.from([3, 1, 2, 2, 1, 2]),
    Int32Array.from([3, 2, 2, 1, 1, 2]),
    Int32Array.from([3, 2, 2, 2, 1, 1]),
    Int32Array.from([2, 1, 2, 1, 2, 3]),
    Int32Array.from([2, 1, 2, 3, 2, 1]),
    Int32Array.from([2, 3, 2, 1, 2, 1]),
    Int32Array.from([1, 1, 1, 3, 2, 3]),
    Int32Array.from([1, 3, 1, 1, 2, 3]),
    Int32Array.from([1, 3, 1, 3, 2, 1]),
    Int32Array.from([1, 1, 2, 3, 1, 3]),
    Int32Array.from([1, 3, 2, 1, 1, 3]),
    Int32Array.from([1, 3, 2, 3, 1, 1]),
    Int32Array.from([2, 1, 1, 3, 1, 3]),
    Int32Array.from([2, 3, 1, 1, 1, 3]),
    Int32Array.from([2, 3, 1, 3, 1, 1]),
    Int32Array.from([1, 1, 2, 1, 3, 3]),
    Int32Array.from([1, 1, 2, 3, 3, 1]),
    Int32Array.from([1, 3, 2, 1, 3, 1]),
    Int32Array.from([1, 1, 3, 1, 2, 3]),
    Int32Array.from([1, 1, 3, 3, 2, 1]),
    Int32Array.from([1, 3, 3, 1, 2, 1]),
    Int32Array.from([3, 1, 3, 1, 2, 1]),
    Int32Array.from([2, 1, 1, 3, 3, 1]),
    Int32Array.from([2, 3, 1, 1, 3, 1]),
    Int32Array.from([2, 1, 3, 1, 1, 3]),
    Int32Array.from([2, 1, 3, 3, 1, 1]),
    Int32Array.from([2, 1, 3, 1, 3, 1]),
    Int32Array.from([3, 1, 1, 1, 2, 3]),
    Int32Array.from([3, 1, 1, 3, 2, 1]),
    Int32Array.from([3, 3, 1, 1, 2, 1]),
    Int32Array.from([3, 1, 2, 1, 1, 3]),
    Int32Array.from([3, 1, 2, 3, 1, 1]),
    Int32Array.from([3, 3, 2, 1, 1, 1]),
    Int32Array.from([3, 1, 4, 1, 1, 1]),
    Int32Array.from([2, 2, 1, 4, 1, 1]),
    Int32Array.from([4, 3, 1, 1, 1, 1]),
    Int32Array.from([1, 1, 1, 2, 2, 4]),
    Int32Array.from([1, 1, 1, 4, 2, 2]),
    Int32Array.from([1, 2, 1, 1, 2, 4]),
    Int32Array.from([1, 2, 1, 4, 2, 1]),
    Int32Array.from([1, 4, 1, 1, 2, 2]),
    Int32Array.from([1, 4, 1, 2, 2, 1]),
    Int32Array.from([1, 1, 2, 2, 1, 4]),
    Int32Array.from([1, 1, 2, 4, 1, 2]),
    Int32Array.from([1, 2, 2, 1, 1, 4]),
    Int32Array.from([1, 2, 2, 4, 1, 1]),
    Int32Array.from([1, 4, 2, 1, 1, 2]),
    Int32Array.from([1, 4, 2, 2, 1, 1]),
    Int32Array.from([2, 4, 1, 2, 1, 1]),
    Int32Array.from([2, 2, 1, 1, 1, 4]),
    Int32Array.from([4, 1, 3, 1, 1, 1]),
    Int32Array.from([2, 4, 1, 1, 1, 2]),
    Int32Array.from([1, 3, 4, 1, 1, 1]),
    Int32Array.from([1, 1, 1, 2, 4, 2]),
    Int32Array.from([1, 2, 1, 1, 4, 2]),
    Int32Array.from([1, 2, 1, 2, 4, 1]),
    Int32Array.from([1, 1, 4, 2, 1, 2]),
    Int32Array.from([1, 2, 4, 1, 1, 2]),
    Int32Array.from([1, 2, 4, 2, 1, 1]),
    Int32Array.from([4, 1, 1, 2, 1, 2]),
    Int32Array.from([4, 2, 1, 1, 1, 2]),
    Int32Array.from([4, 2, 1, 2, 1, 1]),
    Int32Array.from([2, 1, 2, 1, 4, 1]),
    Int32Array.from([2, 1, 4, 1, 2, 1]),
    Int32Array.from([4, 1, 2, 1, 2, 1]),
    Int32Array.from([1, 1, 1, 1, 4, 3]),
    Int32Array.from([1, 1, 1, 3, 4, 1]),
    Int32Array.from([1, 3, 1, 1, 4, 1]),
    Int32Array.from([1, 1, 4, 1, 1, 3]),
    Int32Array.from([1, 1, 4, 3, 1, 1]),
    Int32Array.from([4, 1, 1, 1, 1, 3]),
    Int32Array.from([4, 1, 1, 3, 1, 1]),
    Int32Array.from([1, 1, 3, 1, 4, 1]),
    Int32Array.from([1, 1, 4, 1, 3, 1]),
    Int32Array.from([3, 1, 1, 1, 4, 1]),
    Int32Array.from([4, 1, 1, 1, 3, 1]),
    Int32Array.from([2, 1, 1, 4, 1, 2]),
    Int32Array.from([2, 1, 1, 2, 1, 4]),
    Int32Array.from([2, 1, 1, 2, 3, 2]),
    Int32Array.from([2, 3, 3, 1, 1, 1, 2])
  ];
  Code128Reader.MAX_AVG_VARIANCE = 0.25;
  Code128Reader.MAX_INDIVIDUAL_VARIANCE = 0.7;
  Code128Reader.CODE_SHIFT = 98;
  Code128Reader.CODE_CODE_C = 99;
  Code128Reader.CODE_CODE_B = 100;
  Code128Reader.CODE_CODE_A = 101;
  Code128Reader.CODE_FNC_1 = 102;
  Code128Reader.CODE_FNC_2 = 97;
  Code128Reader.CODE_FNC_3 = 96;
  Code128Reader.CODE_FNC_4_A = 101;
  Code128Reader.CODE_FNC_4_B = 100;
  Code128Reader.CODE_START_A = 103;
  Code128Reader.CODE_START_B = 104;
  Code128Reader.CODE_START_C = 105;
  Code128Reader.CODE_STOP = 106;

  // entry.js
  var readers = [new Code128Reader(), new QRCodeReader()];
  function read(frame) {
    const { width, height, data } = frame, pixels = new Uint8ClampedArray(width * height);
    for (let i = 0, j = 0; i < pixels.length; i++, j += 4) pixels[i] = data[j] + 2 * data[j + 1] + data[j + 2] >> 2;
    const bitmap = new BinaryBitmap(new HybridBinarizer(new RGBLuminanceSource(pixels, width, height)));
    for (const reader of readers) {
      try {
        return reader.decode(bitmap).getText();
      } catch {
      } finally {
        reader.reset();
      }
    }
    return "";
  }
  return __toCommonJS(entry_exports);
})();
