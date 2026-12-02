/* ===================== arcade-data.js : the Code Arcade question bank, one entry per topic =====================
   out  : { c: code, o: exact output, w: wrong outputs, y: why }
   fill : { c: code with ___ , a: the right piece, w: wrong pieces, o: what it must print (or g: the goal), y: why }
   bug  : { c: code, l: line with the bug (1-based), f: that line fixed, o: what it should print (or g: the goal), y: why }
   k    : 'jdbc' = compile-checked only (java.sql), 'none' = JavaFX/Spring/needs a database, not machine-checked.
   Everything else is checked by compiling and running it (scratch harness): outputs are exactly what Java prints,
   every wrong fill fails to compile or prints something else, and every bug fails before the fix and passes after it. */
const ARCADE = {
1: { name: 'Introduction & Java basics',
out: [
{ c: `int x = 7;
int y = 2;
System.out.println(x / y + " " + x % y);`, o: '3 1', w: ['3.5 1', '3 0.5', '4 1'], y: 'int / int drops the fraction (3) and % gives the remainder (1).' },
{ c: `int score = 72;
if (score >= 80) System.out.println("A");
else if (score >= 70) System.out.println("B");
else if (score >= 60) System.out.println("C");
else System.out.println("F");`, o: 'B', w: ['A', 'C', 'B\nC'], y: 'The ladder stops at the first true test: 72 >= 70.' },
{ c: `int day = 2;
switch (day) {
    case 1: System.out.print("Mon ");
    case 2: System.out.print("Tue ");
    case 3: System.out.print("Wed ");
        break;
    default: System.out.print("Other");
}`, o: 'Tue Wed', w: ['Tue', 'Tue Wed Other', 'Mon Tue Wed'], y: 'case 2 matches, then falls through into case 3 until the break.' },
{ c: `int a = 5;
int b = a++ + ++a;
System.out.println(a + " " + b);`, o: '7 12', w: ['7 11', '6 12', '7 13'], y: 'a++ gives 5 (a becomes 6), ++a makes a 7 and gives 7: b = 12.' },
{ c: `boolean ok = 10 > 3 && 5 > 8 || 2 == 2;
System.out.println(ok);`, o: 'true', w: ['false', 'Compile error'], y: '&& is done before ||: (true && false) || true is true.' },
{ c: `double d = 9.99;
int n = (int) d;
char c = (char) ('A' + n);
System.out.println(n + " " + c);`, o: '9 J', w: ['10 K', '9 74', '9.99 J'], y: '(int) 9.99 is 9 (no rounding); \'A\' + 9 is 74, which is \'J\'.' },
{ c: `int k = 10;
k += 5;
k *= 2;
k -= k / 3;
System.out.println(k);`, o: '20', w: ['10', '30', '25'], y: '10 → 15 → 30, then 30 − 30 / 3 = 20.' }],
fill: [
{ c: `int marks = 85;
String grade = (marks >= 80) ___ "A" : "B";
System.out.println(grade);`, a: '?', w: [':', '&&', '=='], o: 'A', y: 'The conditional operator is  test ? valueIfTrue : valueIfFalse.' },
{ c: `int a = 17, b = 5;
System.out.println(a ___ b);`, a: '%', w: ['/', '-', '*'], o: '2', y: '17 % 5 is the remainder of 17 ÷ 5, which is 2.' },
{ c: `double price = 99.7;
int taka = ___ price;
System.out.println(taka);`, a: '(int)', w: ['(double)', 'int', '(long)'], o: '99', y: 'Going from double to int loses data, so Java needs an explicit (int) cast.' },
{ c: `int month = 4;
switch (month) {
    case 4: System.out.println("April");
        ___;
    case 5: System.out.println("May");
}`, a: 'break', w: ['continue', 'stop', 'end'], o: 'April', y: 'Without break the switch falls through into case 5. continue is only for loops.' },
{ c: `int x = 4;
if (x ___ 2 == 0) System.out.println("even");
else System.out.println("odd");`, a: '%', w: ['/', '*', '-'], o: 'even', y: 'A number is even when x % 2 == 0.' },
{ c: `char ch = 'b';
ch = (char) (ch ___ 1);
System.out.println(ch);`, a: '+', w: ['-', '*', '/'], o: 'c', y: 'A char is a number: \'b\' + 1 is \'c\'.' }],
bug: [
{ c: `int a = 7, b = 2;
double avg = (a + b) / 2;
System.out.println(avg);`, l: 2, f: 'double avg = (a + b) / 2.0;', o: '4.5', y: '(a + b) / 2 is int division (4) before it is stored in the double. Divide by 2.0.' },
{ c: `int age = 20;
if (age = 18) {
    System.out.println("Just adult");
} else {
    System.out.println("Not 18");
}`, l: 2, f: 'if (age == 18) {', o: 'Not 18', y: '= assigns, == compares. An if needs a boolean, so age = 18 does not compile.' },
{ c: `int n = 3;
switch (n) {
    case 3: System.out.println("three");
    case 4: System.out.println("four");
}`, l: 3, f: '    case 3: System.out.println("three"); break;', o: 'three', y: 'case 3 has no break, so it falls through and also prints "four".' },
{ c: `int x = 5;
int y = 10;
int max = (x > y) ? y : x;
System.out.println("max = " + max);`, l: 3, f: 'int max = (x > y) ? x : y;', o: 'max = 10', y: 'The two results are swapped: this picks the smaller number.' },
{ c: `byte b = 127;
b = b + 1;
System.out.println(b);`, l: 2, f: 'b++;', o: '-128', y: 'b + 1 is an int and cannot go back into a byte without a cast; b++ (or b += 1) casts for you, and 127 + 1 wraps to −128.' }]
},
2: { name: 'Loops',
out: [
{ c: `int sum = 0;
for (int i = 1; i <= 5; i++) {
    sum += i;
}
System.out.println(sum);`, o: '15', w: ['10', '14', '5'], y: '1 + 2 + 3 + 4 + 5 = 15.' },
{ c: `int i = 10;
while (i > 0) {
    System.out.print(i + " ");
    i -= 3;
}`, o: '10 7 4 1', w: ['10 7 4', '10 7 4 1 -2', '9 6 3'], y: 'After 1 comes −2, which fails i > 0.' },
{ c: `int n = 5;
do {
    System.out.print(n + " ");
    n++;
} while (n < 3);`, o: '5', w: ['', '5 6', '3 4 5'], y: 'A do-while runs its body once before it checks the condition.' },
{ c: `for (int i = 1; i <= 6; i++) {
    if (i % 3 == 0) continue;
    System.out.print(i);
}`, o: '1245', w: ['12', '123456', '36'], y: 'continue skips the print for 3 and 6 only.' },
{ c: `outer:
for (int i = 1; i <= 3; i++) {
    for (int j = 1; j <= 3; j++) {
        if (j == 2) continue outer;
        if (i == 3) break outer;
        System.out.print(i + "" + j + " ");
    }
}`, o: '11 21', w: ['11 21 31', '11 12 21 22', '11'], y: 'j == 2 jumps to the next i; when i is 3, break outer ends both loops before printing.' },
{ c: `int n = 1234, rev = 0;
while (n > 0) {
    rev = rev * 10 + n % 10;
    n /= 10;
}
System.out.println(rev);`, o: '4321', w: ['1234', '10', '432'], y: '% 10 takes the last digit and / 10 removes it, so the digits come out in reverse.' },
{ c: `for (int i = 1; i <= 3; i++) {
    for (int j = 1; j <= i; j++) {
        System.out.print(j);
    }
    System.out.print(" ");
}`, o: '1 12 123', w: ['1 22 333', '123 12 1', '111 22 3'], y: 'Row i prints 1 up to i.' }],
fill: [
{ c: `for (int i = 2; i ___ 10; i += 2) {
    System.out.print(i + " ");
}`, a: '<=', w: ['<', '>', '=='], o: '2 4 6 8 10', y: 'To include 10 the test must be i <= 10.' },
{ c: `int i = 1;
___ (i <= 3) {
    System.out.print(i);
    i++;
}`, a: 'while', w: ['if', 'for', 'do'], o: '123', y: 'while repeats while the test is true; if would run only once.' },
{ c: `int[] marks = {70, 85, 90};
int total = 0;
for (int m ___ marks) {
    total += m;
}
System.out.println(total);`, a: ':', w: ['in', ';', '='], o: '245', y: 'The for-each loop is written  for (type name : array).' },
{ c: `for (int i = 1; i <= 10; i++) {
    if (i == 4) ___;
    System.out.print(i);
}`, a: 'break', w: ['continue', 'exit', 'stop'], o: '123', y: 'break leaves the loop; continue would only skip 4.' },
{ c: `int count = 0;
for (int i = 0; i < 3; i++)
    for (int j = 0; j < ___; j++)
        count++;
System.out.println(count);`, a: '2', w: ['3', 'i', '1'], o: '6', y: '3 outer passes × 2 inner passes = 6.' },
{ c: `int n = 5, fact = 1;
for (int i = 1; i <= n; i++) {
    fact ___ i;
}
System.out.println(fact);`, a: '*=', w: ['+=', '=', '-='], o: '120', y: '5! = 1 × 2 × 3 × 4 × 5 = 120.' }],
bug: [
{ c: `int sum = 0;
for (int i = 1; i < 5; i++) {
    sum += i;
}
System.out.println("1+...+5 = " + sum);`, l: 2, f: 'for (int i = 1; i <= 5; i++) {', o: '1+...+5 = 15', y: 'i < 5 stops at 4, so 5 is never added.' },
{ c: `int count = 0;
for (int i = 0; i < 10; i++); {
    count++;
}
System.out.println(count);`, l: 2, f: 'for (int i = 0; i < 10; i++) {', o: '10', y: 'The ; after the for is an empty loop body; the block below runs only once.' },
{ c: `int n = 4;
int fact = 0;
for (int i = 1; i <= n; i++) {
    fact *= i;
}
System.out.println(fact);`, l: 2, f: 'int fact = 1;', o: '24', y: 'Anything times 0 is 0: a product must start at 1.' },
{ c: `int n = 9, evens = 0;
for (int i = 1; i <= n; i++) {
    if (i % 2 == 1) evens++;
}
System.out.println(evens + " even numbers");`, l: 3, f: '    if (i % 2 == 0) evens++;', o: '4 even numbers', y: 'i % 2 == 1 counts the odd numbers.' },
{ c: `int x = 0;
do {
    x += 2;
} while (x < 10)
System.out.println(x);`, l: 4, f: '} while (x < 10);', o: '10', y: 'A do-while ends with a semicolon after the condition.' }]
},
3: { name: 'Arrays, sorting & searching',
out: [
{ c: `int[] a = new int[4];
a[1] = 5;
System.out.println(a[0] + a[1] + a.length);`, o: '9', w: ['054', '5', '9.0'], y: 'New int arrays hold 0s: 0 + 5 + 4 = 9 (all ints, so they add).' },
{ c: `int[] a = {1, 2, 3};
int[] b = a;
b[0] = 9;
System.out.println(a[0] + " " + b[0]);`, o: '9 9', w: ['1 9', '9 1', '1 1'], y: 'b = a copies the reference: both names point at one array.' },
{ c: `int[][] g = {{1, 2, 3}, {4, 5}, {6}};
System.out.println(g.length + " " + g[1].length + " " + g[2][0]);`, o: '3 2 6', w: ['6 2 6', '3 3 6', '3 2 4'], y: '3 rows; row 1 has 2 items; row 2 starts with 6.' },
{ c: `import java.util.Arrays;
int[] a = {5, 2, 9, 1};
Arrays.sort(a);
System.out.println(Arrays.toString(a));`, o: '[1, 2, 5, 9]', w: ['[5, 2, 9, 1]', '[9, 5, 2, 1]', '1 2 5 9'], y: 'Arrays.sort sorts in place, smallest first; toString adds the brackets and commas.' },
{ c: `int[] a = {4, 3, 2, 1};
for (int j = 0; j < a.length - 1; j++) {
    if (a[j] > a[j + 1]) {
        int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
    }
}
for (int x : a) System.out.print(x);`, o: '3214', w: ['1234', '4321', '3241'], y: 'One bubble-sort pass carries the biggest value (4) to the end.' },
{ c: `int[] a = {2, 4, 6, 8, 10};
int lo = 0, hi = a.length - 1, steps = 0;
while (lo <= hi) {
    int mid = (lo + hi) / 2;
    steps++;
    if (a[mid] == 8) break;
    if (a[mid] < 8) lo = mid + 1; else hi = mid - 1;
}
System.out.println(steps);`, o: '2', w: ['4', '1', '3'], y: 'mid = 2 (6 is too small), then mid = 3 finds 8.' },
{ c: `int[] a = {3, 1, 4, 1, 5};
int count = 0;
for (int x : a) if (x == 1) count++;
System.out.println(count + " " + a[a.length - 1]);`, o: '2 5', w: ['1 5', '2 1', '2 4'], y: '1 appears twice, and the last element is a[4] = 5.' }],
fill: [
{ c: `int[] nums = {4, 7, 1};
System.out.println(nums.___);`, a: 'length', w: ['length()', 'size()', 'size'], o: '3', y: 'For arrays, length is a field (no brackets). Strings use length().' },
{ c: `int[] a = {9, 3, 7};
int max = a[0];
for (int i = 1; i < a.length; i++)
    if (a[i] ___ max) max = a[i];
System.out.println(max);`, a: '>', w: ['<', '<=', '!='], o: '9', y: 'Replace max only by a bigger value.' },
{ c: `int[][] m = new int[2][___];
m[1][2] = 5;
System.out.println(m[1][2] + m[0].length);`, a: '3', w: ['2', '4', '1'], o: '8', y: 'Column index 2 needs 3 columns; 5 + 3 = 8.' },
{ c: `int[] a = {1, 2, 3};
int[] b = a.___();
b[0] = 9;
System.out.println(a[0]);`, a: 'clone', w: ['copy', 'toArray', 'length'], o: '1', y: 'clone() makes a new array, so changing b leaves a alone.' },
{ c: `int[] a = {5, 8, 2};
for (int i = a.length - 1; i ___ 0; i--)
    System.out.print(a[i]);`, a: '>=', w: ['>', '<', '<='], o: '285', y: 'Going backwards, index 0 must still be included.' },
{ c: `String[] names = new String[2];
names[0] = "Ana";
System.out.println(names[0] + " " + names[___]);`, a: '1', w: ['2', '0', '-1'], o: 'Ana null', y: 'A new String array holds null; valid indexes are 0 and 1.' }],
bug: [
{ c: `int[] a = {4, 6, 8};
int sum = 0;
for (int i = 0; i <= a.length; i++) {
    sum += a[i];
}
System.out.println(sum);`, l: 3, f: 'for (int i = 0; i < a.length; i++) {', o: '18', y: 'The last index is length − 1; a[3] throws ArrayIndexOutOfBoundsException.' },
{ c: `int[] a = {1, 2, 3};
int[] b = a;
b[0] = 100;
System.out.println(a[0]);`, l: 2, f: 'int[] b = a.clone();', o: '1', y: 'b = a is not a copy, just a second name for the same array.' },
{ c: `int[] a = new int[3];
a[0] = 5; a[1] = 7; a[2] = 9;
int last = a[a.length];
System.out.println(last);`, l: 3, f: 'int last = a[a.length - 1];', o: '9', y: 'a.length is 3, but the last index is 2.' },
{ c: `int[] a = {3, 9, 4};
int max = 0;
for (int x : a) {
    if (x > max) x = max;
}
System.out.println(max);`, l: 4, f: '    if (x > max) max = x;', o: '9', y: 'The assignment is backwards: max never changes.' },
{ c: `int[][] g = new int[2][3];
g[1][2] = 7;
System.out.println(g[2][1]);`, l: 3, f: 'System.out.println(g[1][2]);', o: '7', y: 'Row first, then column: g[1][2]. Row 2 does not exist.' }]
},
4: { name: 'Classes, objects & encapsulation',
out: [
{ c: `class Counter {
    int n;
    void add() { n++; }
}
Counter a = new Counter();
Counter b = new Counter();
a.add(); a.add(); b.add();
System.out.println(a.n + " " + b.n);`, o: '2 1', w: ['3 3', '2 2', '1 2'], y: 'Each object has its own n.' },
{ c: `class Student {
    String name = "none";
    Student(String name) { name = name; }
}
Student s = new Student("Rahim");
System.out.println(s.name);`, o: 'none', w: ['Rahim', 'null', 'Compile error'], y: 'name = name assigns the parameter to itself; the field keeps "none". Use this.name.' },
{ c: `class Point {
    int x, y;
    Point(int x, int y) { this.x = x; this.y = y; }
    String show() { return "(" + x + "," + y + ")"; }
}
Point p = new Point(3, 4);
Point q = p;
q.x = 10;
System.out.println(p.show());`, o: '(10,4)', w: ['(3,4)', '(10,10)', '(3,10)'], y: 'q and p point at the same Point.' },
{ c: `class Box {
    int w;
    double d;
    boolean full;
    String label;
}
Box b = new Box();
System.out.println(b.w + " " + b.d + " " + b.full + " " + b.label);`, o: '0 0.0 false null', w: ['0 0 false null', '0 0.0 false', 'Compile error'], y: 'Fields get default values: 0, 0.0, false and null.' },
{ c: `class Account {
    private int balance;
    void deposit(int amt) { if (amt > 0) balance += amt; }
    int getBalance() { return balance; }
}
Account acc = new Account();
acc.deposit(500);
acc.deposit(-200);
System.out.println(acc.getBalance());`, o: '500', w: ['300', '700', '0'], y: 'Encapsulation: deposit refuses the negative amount.' },
{ c: `class Lamp {
    boolean on;
    Lamp() { System.out.print("new "); }
    Lamp(boolean on) { this(); this.on = on; }
}
Lamp l = new Lamp(true);
System.out.println(l.on);`, o: 'new true', w: ['true', 'new false', 'new new true'], y: 'this() runs the other constructor first, then on is set.' }],
fill: [
{ c: `class Car {
    String model;
    Car(String model) { ___.model = model; }
}
Car c = new Car("Axio");
System.out.println(c.model);`, a: 'this', w: ['super', 'Car', 'self'], o: 'Axio', y: 'this.model is the field; plain model is the parameter.' },
{ c: `class Pen {
    String color = "blue";
}
Pen p = ___ Pen();
System.out.println(p.color);`, a: 'new', w: ['create', 'make', 'class'], o: 'blue', y: 'new creates an object and returns a reference to it.' },
{ c: `class Account {
    private double balance = 100;
    double ___() { return balance; }
}
Account a = new Account();
System.out.println(a.getBalance());`, a: 'getBalance', w: ['balance', 'get', 'setBalance'], o: '100.0', y: 'A getter lets other classes read a private field.' },
{ c: `class Dog {
    String name;
    Dog(String n) { name = n; }
}
Dog d = new Dog(___);
System.out.println(d.name);`, a: '"Rex"', w: ['Rex', "'Rex'", '""'], o: 'Rex', y: 'A String literal needs double quotes.' },
{ c: `class Box {
    int size;
}
Box a = new Box();
Box b = ___;
b.size = 5;
System.out.println(a.size);`, a: 'a', w: ['new Box()', 'null', 'Box'], o: '5', y: 'b = a makes b point at the same object, so a.size changes too.' },
{ c: `class Circle {
    double r;
    Circle(double r) { this.r = r; }
    double area() { return 3 * r ___ r; }
}
System.out.println(new Circle(2).area());`, a: '*', w: ['+', '/', '-'], o: '12.0', y: 'Area ≈ 3 × r × r = 12.0.' }],
bug: [
{ c: `class Student {
    String name;
    Student(String name) {
        name = name;
    }
}
Student s = new Student("Nabila");
System.out.println(s.name);`, l: 4, f: '        this.name = name;', o: 'Nabila', y: 'The parameter hides the field; only this.name reaches the field.' },
{ c: `class Phone {
    String brand;
}
Phone p;
p.brand = "Walton";
System.out.println(p.brand);`, l: 4, f: 'Phone p = new Phone();', o: 'Walton', y: 'A reference must point at an object (new) before you use it.' },
{ c: `class Rect {
    int w, h;
    Rect(int w, int h) { this.w = w; this.h = h; }
    int area() { return w + h; }
}
System.out.println(new Rect(3, 4).area());`, l: 4, f: '    int area() { return w * h; }', o: '12', y: 'Area is width × height.' },
{ c: `class Bulb {
    private boolean on;
    void turnOn() { on = true; }
    boolean isOn() { return on; }
}
Bulb b = new Bulb();
b.on = true;
System.out.println(b.isOn());`, l: 7, f: 'b.turnOn();', o: 'true', y: 'on is private: outside code must use the method.' },
{ c: `class Item {
    int qty;
    Item(int qty) { this.qty = qty; }
}
Item it = new Item();
System.out.println(it.qty);`, l: 5, f: 'Item it = new Item(3);', o: '3', y: 'Writing a constructor removes the free no-argument one.' }]
},
5: { name: 'Overloading, parameters & recursion',
out: [
{ c: `static void show(int x) { System.out.print("int "); }
static void show(double x) { System.out.print("double "); }
static void show(String x) { System.out.print("String "); }

show(5);
show(5.0);
show("5");
show('5');`, o: 'int double String int', w: ['int double String String', 'int double String char', 'Compile error'], y: 'There is no show(char), so the char widens to int.' },
{ c: `static void change(int x, int[] arr) {
    x = 100;
    arr[0] = 100;
}

int n = 1;
int[] a = {1};
change(n, a);
System.out.println(n + " " + a[0]);`, o: '1 100', w: ['100 100', '1 1', '100 1'], y: 'n is copied; the array reference is copied too, but it still points at the same array.' },
{ c: `static int f(int n) {
    if (n <= 1) return 1;
    return n * f(n - 1);
}

System.out.println(f(5));`, o: '120', w: ['24', '15', '5'], y: '5 × 4 × 3 × 2 × 1 = 120.' },
{ c: `static void count(int n) {
    if (n == 0) return;
    count(n - 1);
    System.out.print(n + " ");
}

count(3);`, o: '1 2 3', w: ['3 2 1', '3 2 1 0', '0 1 2 3'], y: 'The print comes after the recursive call, so it happens on the way back.' },
{ c: `static int sumDigits(int n) {
    if (n < 10) return n;
    return n % 10 + sumDigits(n / 10);
}

System.out.println(sumDigits(4096));`, o: '19', w: ['4096', '6', '18'], y: '6 + 9 + 0 + 4 = 19.' },
{ c: `static int fib(int n) {
    return n < 2 ? n : fib(n - 1) + fib(n - 2);
}

System.out.println(fib(7));`, o: '13', w: ['8', '21', '7'], y: '0, 1, 1, 2, 3, 5, 8, 13: fib(7) is 13.' },
{ c: `static int add(int a, int b) { return a + b; }
static double add(double a, double b) { return a + b + 0.5; }

System.out.println(add(2, 3) + " " + add(2, 3.0));`, o: '5 5.5', w: ['5.5 5.5', '5 5', '5 6'], y: 'add(2, 3) matches the int version; 3.0 forces the double version.' }],
fill: [
{ c: `static int power(int b, int e) {
    if (e == 0) return ___;
    return b * power(b, e - 1);
}

System.out.println(power(2, 5));`, a: '1', w: ['0', 'b', 'e'], o: '32', y: 'b⁰ = 1 is the base case.' },
{ c: `static int max(int a, int b) { return a > b ? a : b; }
static int max(int a, int b, int c) { return max(max(a, b), ___); }

System.out.println(max(4, 2, 7));`, a: 'c', w: ['a', 'b', '0'], o: '7', y: 'The 3-argument overload reuses the 2-argument one.' },
{ c: `static void swap(int[] a) {
    int t = a[0]; a[0] = a[1]; a[1] = ___;
}

int[] p = {3, 8};
swap(p);
System.out.println(p[0] + " " + p[1]);`, a: 't', w: ['a[0]', 'a[1]', 'p'], o: '8 3', y: 't saved the old a[0].' },
{ c: `static int sum(int n) {
    if (n == 0) return 0;
    return n + sum(___);
}

System.out.println(sum(4));`, a: 'n - 1', w: ['n', 'n + 1', 'n / 2'], o: '10', y: 'Each call must move towards the base case: 4 + 3 + 2 + 1 = 10.' },
{ c: `static void greet() { System.out.println("Hi"); }
static void greet(String name) { System.out.println("Hi " + name); }

greet(___);`, a: '"Mina"', w: ['', 'Mina', '"Mina", 1'], o: 'Hi Mina', y: 'One String argument picks the greet(String) overload.' },
{ c: `class Box {
    int w, h;
    Box(int s) { ___(s, s); }
    Box(int w, int h) { this.w = w; this.h = h; }
}
Box b = new Box(4);
System.out.println(b.w * b.h);`, a: 'this', w: ['super', 'Box', 'new Box'], o: '16', y: 'this(...) calls another constructor of the same class.' }],
bug: [
{ c: `static int fact(int n) {
    if (n == 0) return 0;
    return n * fact(n - 1);
}

System.out.println(fact(4));`, l: 2, f: '    if (n == 0) return 1;', o: '24', y: 'With base case 0, every product becomes 0. 0! is 1.' },
{ c: `static int addTen(int x) {
    return x + 10;
}

int score = 5;
addTen(score);
System.out.println(score);`, l: 6, f: 'score = addTen(score);', o: '15', y: 'The method returns a new value; it cannot change score, so store the result.' },
{ c: `static int sum(int n) {
    if (n == 0) return 0;
    return n + sum(n);
}

System.out.println(sum(3));`, l: 3, f: '    return n + sum(n - 1);', o: '6', y: 'sum(n) calls itself with the same n forever: StackOverflowError.' },
{ c: `static int area(int s) { return s * s; }
static double area(int s) { return s * s * 1.0; }
static int area(int w, int h) { return w * h; }

System.out.println(area(3) + area(2, 5));`, l: 2, f: 'static double area(double r) { return 3.14 * r * r; }', o: '19', y: 'Overloads must differ in their parameters, not only in the return type.' },
{ c: `static boolean isEven(int n) {
    if (n % 2 == 0) return true;
}

System.out.println(isEven(4));`, l: 2, f: '    return n % 2 == 0;', o: 'true', y: 'Every path must return a value; the odd case returns nothing.' }]
},
6: { name: 'Access, static, final & nested classes',
out: [
{ c: `class Counter {
    static int total = 0;
    int mine = 0;
    Counter() { total++; mine++; }
}
Counter a = new Counter();
Counter b = new Counter();
Counter c = new Counter();
System.out.println(Counter.total + " " + c.mine);`, o: '3 1', w: ['1 1', '3 3', '1 3'], y: 'One shared total for the class; each object has its own mine.' },
{ c: `class Config {
    static { System.out.print("A"); }
    Config() { System.out.print("B"); }
}
new Config();
new Config();`, o: 'ABB', w: ['ABAB', 'AB', 'BB'], y: 'A static block runs once, when the class is loaded.' },
{ c: `class Box {
    static int count;
    int id;
    Box() { count++; id = count; }
}
Box x = new Box();
Box y = new Box();
System.out.println(x.id + " " + y.id + " " + x.count);`, o: '1 2 2', w: ['1 2 1', '2 2 2', '1 1 2'], y: 'id copies the count at that moment; count itself is shared.' },
{ c: `final int[] a = {1, 2};
a[0] = 9;
System.out.println(a[0]);`, o: '9', w: ['1', 'Compile error'], y: 'final fixes the reference, not the contents of the array.' },
{ c: `class Outer {
    static int x = 5;
    static class Inner {
        int get() { return x * 2; }
    }
}
Outer.Inner in = new Outer.Inner();
System.out.println(in.get());`, o: '10', w: ['5', 'Compile error', '0'], y: 'A static nested class can use the outer class’s static fields.' },
{ c: `class Outer {
    int v = 3;
    class Inner {
        int v = 7;
        int sum() { return v + Outer.this.v; }
    }
}
Outer o = new Outer();
Outer.Inner i = o.new Inner();
System.out.println(i.sum());`, o: '10', w: ['14', '6', 'Compile error'], y: 'v is Inner’s own (7); Outer.this.v is the outer object’s (3).' },
{ c: `interface Greeter { String hi(); }
Greeter g = new Greeter() {
    public String hi() { return "Salam"; }
};
System.out.println(g.hi() + "!");`, o: 'Salam!', w: ['hi!', 'Compile error', 'null!'], y: 'An anonymous class implements the interface on the spot.' }],
fill: [
{ c: `class MathUtil {
    ___ int square(int x) { return x * x; }
}
System.out.println(MathUtil.square(6));`, a: 'static', w: ['final', 'public', 'private'], o: '36', y: 'Calling through the class name needs a static method.' },
{ c: `class Circle {
    static ___ double PI = 3.14;
}
System.out.println(Circle.PI * 2);`, a: 'final', w: ['void', 'int', 'return'], o: '6.28', y: 'static final makes a class constant.' },
{ c: `class Ticket {
    private static int next = 1;
    int no;
    Ticket() { no = ___; }
}
Ticket a = new Ticket();
Ticket b = new Ticket();
System.out.println(a.no + " " + b.no);`, a: 'next++', w: ['++next', 'next', 'next + 1'], o: '1 2', y: 'next++ hands out the current number, then moves on.' },
{ c: `class Outer {
    class Inner { String msg() { return "inside"; } }
}
Outer o = new Outer();
Outer.Inner in = o.___ Inner();
System.out.println(in.msg());`, a: 'new', w: ['this', 'create', 'static'], o: 'inside', y: 'An inner object is made from an outer one: o.new Inner().' },
{ c: `class Temp {
    private int c = 30;
    int ___() { return c; }
}
System.out.println(new Temp().getC() + 1);`, a: 'getC', w: ['c', 'get', 'setC'], o: '31', y: 'The getter name must match the call.' },
{ c: `final int LIMIT = 3;
int count = 0;
for (int i = 0; i < ___; i++) count++;
System.out.println(count);`, a: 'LIMIT', w: ['LIMIT++', 'limit', '"LIMIT"'], o: '3', y: 'A final variable is read like any other; it just cannot change.' }],
bug: [
{ c: `class Counter {
    int count = 0;
    static void add() { count++; }
}
Counter.add();
System.out.println(Counter.count);`, l: 2, f: '    static int count = 0;', o: '1', y: 'A static method cannot use an instance field: make count static.' },
{ c: `class Shop {
    final double VAT = 0.15;
    void setVat() { VAT = 0.10; }
}
Shop s = new Shop();
System.out.println(s.VAT);`, l: 3, f: '    void setVat() { }', o: '0.15', y: 'A final field cannot be assigned again.' },
{ c: `class Player {
    static int players = 0;
    String name;
    Player(String n) { name = n; }
}
new Player("A");
new Player("B");
System.out.println(Player.players);`, l: 4, f: '    Player(String n) { name = n; players++; }', o: '2', y: 'Nothing ever increases the shared counter.' },
{ c: `class Util {
    private static int twice(int x) { return 2 * x; }
}
System.out.println(Util.twice(4));`, l: 2, f: '    static int twice(int x) { return 2 * x; }', o: '8', y: 'private hides the method from every other class.' },
{ c: `class Outer {
    class Inner { int v = 5; }
}
Outer.Inner in = new Outer.Inner();
System.out.println(in.v);`, l: 4, f: 'Outer.Inner in = new Outer().new Inner();', o: '5', y: 'An inner (non-static) class needs an outer object first.' }]
},
7: { name: 'Inheritance',
out: [
{ c: `class A { A() { System.out.print("A"); } }
class B extends A { B() { System.out.print("B"); } }
class C extends B { C() { System.out.print("C"); } }
new C();`, o: 'ABC', w: ['CBA', 'C', 'BC'], y: 'Every constructor calls super() first, so the top class finishes first.' },
{ c: `class Person {
    String intro() { return "I am a person"; }
}
class Student extends Person {
    String intro() { return super.intro() + " and a student"; }
}
System.out.println(new Student().intro());`, o: 'I am a person and a student', w: ['I am a person', 'and a student', 'Compile error'], y: 'super.intro() runs the parent’s version inside the override.' },
{ c: `class Shape {
    String name;
    Shape(String n) { name = n; }
}
class Square extends Shape {
    int side;
    Square(int s) { super("square"); side = s; }
}
Square q = new Square(4);
System.out.println(q.name + " " + q.side);`, o: 'square 4', w: ['null 4', 'Compile error', 'square 0'], y: 'super("square") runs Shape’s constructor, which sets name.' },
{ c: `class Animal { int legs = 4; }
class Bird extends Animal { int legs = 2; }
Bird b = new Bird();
Animal a = b;
System.out.println(b.legs + " " + a.legs);`, o: '2 4', w: ['2 2', '4 4', '4 2'], y: 'Fields are not overridden: the variable’s type picks which legs you see.' },
{ c: `class P {
    int v;
    P(int v) { this.v = v; }
    public String toString() { return "P" + v; }
}
P x = new P(1), y = new P(1);
System.out.println(x + " " + x.equals(y));`, o: 'P1 false', w: ['P1 true', '1 false', 'Compile error'], y: 'toString is overridden; equals is Object’s, which compares references.' },
{ c: `class Vehicle {
    Vehicle() { System.out.print("V "); }
    Vehicle(int w) { System.out.print("V" + w + " "); }
}
class Car extends Vehicle {
    Car() { super(4); System.out.print("C"); }
}
new Car();`, o: 'V4 C', w: ['V C', 'V V4 C', 'C V4'], y: 'super(4) picks the one-argument parent constructor only.' },
{ c: `class Account {
    protected int balance = 100;
    void deposit(int x) { balance += x; }
}
class Savings extends Account {
    void addInterest() { deposit(balance / 10); }
}
Savings s = new Savings();
s.addInterest();
System.out.println(s.balance);`, o: '110', w: ['100', '10', '1000'], y: 'The subclass uses the inherited field and method: 100 + 10.' }],
fill: [
{ c: `class Animal { String sound() { return "..."; } }
class Cat ___ Animal { String sound() { return "Meow"; } }
Animal a = new Cat();
System.out.println(a.sound());`, a: 'extends', w: ['implements', 'inherits', 'super'], o: 'Meow', y: 'A class inherits from a class with extends.' },
{ c: `class Person {
    String name;
    Person(String n) { name = n; }
}
class Teacher extends Person {
    Teacher(String n) { ___(n); }
}
System.out.println(new Teacher("Karim").name);`, a: 'super', w: ['this', 'Person', 'base'], o: 'Karim', y: 'super(n) passes the name up to Person’s constructor.' },
{ c: `class Base { String who() { return "Base"; } }
class Derived extends Base {
    String who() { return "Derived"; }
    String both() { return ___.who() + "+" + who(); }
}
System.out.println(new Derived().both());`, a: 'super', w: ['this', 'Base', 'Object'], o: 'Base+Derived', y: 'super.who() reaches the parent’s version past the override.' },
{ c: `class Shape {
    double area() { return 0; }
}
class Rect extends Shape {
    double w = 2, h = 3;
    @Override double ___() { return w * h; }
}
Shape s = new Rect();
System.out.println(s.area());`, a: 'area', w: ['Area', 'getArea', 'size'], o: '6.0', y: 'An override must have the same name; @Override checks it.' },
{ c: `class A { int x = 1; }
class B extends A { int y = 2; }
B b = new B();
System.out.println(b.x + b.___);`, a: 'y', w: ['x', 'z', 'super.y'], o: '3', y: 'b has its own y and the inherited x.' },
{ c: `class Engine { int hp = 120; }
class Car {
    Engine e = ___ Engine();
}
System.out.println(new Car().e.hp);`, a: 'new', w: ['extends', 'super', 'this'], o: '120', y: 'A Car has an Engine (composition): it simply holds one.' }],
bug: [
{ c: `class Parent {
    Parent(String msg) { System.out.print(msg); }
}
class Child extends Parent {
    Child() { System.out.print("child"); }
}
new Child();`, l: 5, f: '    Child() { super("hi "); System.out.print("child"); }', o: 'hi child', y: 'Parent has no no-argument constructor, so Child must call super(...) itself.' },
{ c: `class Animal { void move() { System.out.println("walks"); } }
class Fish extends Animal {
    void Move() { System.out.println("swims"); }
}
Animal a = new Fish();
a.move();`, l: 3, f: '    void move() { System.out.println("swims"); }', o: 'swims', y: 'Move is a new method, not an override (Java is case-sensitive).' },
{ c: `class A { }
class B { }
class C extends A, B { }
System.out.println("ok");`, l: 3, f: 'class C extends A { }', o: 'ok', y: 'A class can extend only one class.' },
{ c: `class Base {
    private int secret = 42;
}
class Sub extends Base {
    int reveal() { return secret; }
}
System.out.println(new Sub().reveal());`, l: 2, f: '    protected int secret = 42;', o: '42', y: 'private members are not visible in subclasses; protected ones are.' },
{ c: `final class Shape { }
class Circle extends Shape { }
System.out.println("circle");`, l: 1, f: 'class Shape { }', o: 'circle', y: 'A final class cannot be extended.' }]
},
8: { name: 'Polymorphism & abstract classes',
out: [
{ c: `class Shape { double area() { return 0; } }
class Sq extends Shape { double area() { return 4; } }
class Ci extends Shape { double area() { return 3; } }
Shape[] all = { new Sq(), new Ci(), new Shape() };
double sum = 0;
for (Shape s : all) sum += s.area();
System.out.println(sum);`, o: '7.0', w: ['0.0', '7', '4.0'], y: 'Each object runs its own area(): 4 + 3 + 0.' },
{ c: `class A {
    void f(int x) { System.out.print("A-int "); }
}
class B extends A {
    void f(int x) { System.out.print("B-int "); }
    void f(double x) { System.out.print("B-double "); }
}
A a = new B();
a.f(5);
((B) a).f(5.5);`, o: 'B-int B-double', w: ['A-int B-double', 'B-int A-int', 'Compile error'], y: 'f(int) is overridden (B runs); f(double) exists only in B, so the cast is needed.' },
{ c: `abstract class Payment {
    abstract int fee();
    int total(int amt) { return amt + fee(); }
}
class Bkash extends Payment { int fee() { return 20; } }
Payment p = new Bkash();
System.out.println(p.total(500));`, o: '520', w: ['500', 'Compile error', '20'], y: 'total() is inherited and calls the subclass’s fee().' },
{ c: `class Animal { }
class Dog extends Animal { }
Animal a = new Dog();
System.out.println((a instanceof Animal) + " " + (a instanceof Dog) + " " + (a instanceof Object));`, o: 'true true true', w: ['true false true', 'false true true', 'true true false'], y: 'A Dog is a Dog, an Animal and an Object.' },
{ c: `class Base {
    Base() { System.out.print(name() + " "); }
    String name() { return "base"; }
}
class Sub extends Base {
    String name() { return "sub"; }
}
new Sub();`, o: 'sub', w: ['base', 'base sub', 'Compile error'], y: 'Dispatch uses the real object even inside the parent’s constructor.' },
{ c: `class Vehicle { String kind() { return "vehicle"; } }
class Bus extends Vehicle { int seats() { return 40; } }
Vehicle v = new Bus();
if (v instanceof Bus) {
    Bus b = (Bus) v;
    System.out.println(b.kind() + " " + b.seats());
}`, o: 'vehicle 40', w: ['bus 40', 'vehicle', 'Compile error'], y: 'Bus inherits kind(); after the safe cast, seats() is reachable.' },
{ c: `class X { String s() { return "X"; } }
class Y extends X { String s() { return "Y" + super.s(); } }
class Z extends Y { String s() { return "Z" + super.s(); } }
X obj = new Z();
System.out.println(obj.s());`, o: 'ZYX', w: ['X', 'Z', 'XYZ'], y: 'Z’s s() runs and each super.s() goes one level up.' }],
fill: [
{ c: `___ class Shape {
    abstract double area();
}
class Sq extends Shape { double area() { return 9; } }
System.out.println(new Sq().area());`, a: 'abstract', w: ['final', 'static', 'public'], o: '9.0', y: 'A class with an abstract method must itself be abstract.' },
{ c: `class Animal { String say() { return "..."; } }
class Cow extends Animal { String say() { return "Moo"; } }
Animal a = new ___();
System.out.println(a.say());`, a: 'Cow', w: ['Animal', 'Object', 'cow'], o: 'Moo', y: 'The object’s real class (Cow) decides which say() runs.' },
{ c: `class Shape { }
class Circle extends Shape { double r = 2; }
Shape s = new Circle();
Circle c = (___) s;
System.out.println(c.r);`, a: 'Circle', w: ['Shape', 'circle', 'Object'], o: '2.0', y: 'A downcast names the subclass you need.' },
{ c: `abstract class Employee {
    abstract int pay();
}
class Intern extends Employee {
    int ___() { return 8000; }
}
Employee e = new Intern();
System.out.println(e.pay());`, a: 'pay', w: ['Pay', 'salary', 'pay()'], o: '8000', y: 'The subclass must implement the abstract method with the same name.' },
{ c: `class Bird { String fly() { return "flap"; } }
class Penguin extends Bird {
    String fly() { return "can't"; }
}
Bird b = new Penguin();
if (b ___ Penguin) System.out.println(b.fly());`, a: 'instanceof', w: ['==', 'extends', 'is'], o: "can't", y: 'instanceof tests the real class of the object.' },
{ c: `class Media { String play() { return "media"; } }
class Song extends Media { String play() { return "song"; } }
class Video extends Media { String play() { return "video"; } }
Media[] list = { new Song(), new ___() };
for (Media m : list) System.out.print(m.play() + " ");`, a: 'Video', w: ['Media', 'Song', 'video'], o: 'song video', y: 'One array of the parent type can hold every kind of child.' }],
bug: [
{ c: `abstract class Shape {
    abstract double area();
}
class Sq extends Shape {
    double area() { return 4; }
}
Shape s = new Shape();
System.out.println(s.area());`, l: 7, f: 'Shape s = new Sq();', o: '4.0', y: 'An abstract class cannot be instantiated; make a concrete subclass.' },
{ c: `class Animal { void speak() { System.out.println("..."); } }
class Dog extends Animal { void speak() { System.out.println("Woof"); } }
Animal a = new Animal();
a.speak();`, l: 3, f: 'Animal a = new Dog();', o: 'Woof', y: 'The object must really be a Dog for Dog’s speak() to run.' },
{ c: `class Vehicle { }
class Car extends Vehicle { }
class Bike extends Vehicle { }
Vehicle v = new Bike();
Car c = (Car) v;
System.out.println("car");`, l: 4, f: 'Vehicle v = new Car();', o: 'car', y: 'A Bike is not a Car: the cast throws ClassCastException.' },
{ c: `class Shape { double area() { return 0; } }
class Circle extends Shape {
    double r = 1;
    private double area() { return 3.14 * r * r; }
}
Shape s = new Circle();
System.out.println(s.area());`, l: 4, f: '    double area() { return 3.14 * r * r; }', o: '3.14', y: 'An override cannot be less visible than the method it replaces.' },
{ c: `abstract class Payment {
    abstract int fee();
}
class Card extends Payment {
    int fee(int amt) { return amt / 50; }
}
Payment p = new Card();
System.out.println(p.fee());`, l: 5, f: '    int fee() { return 10; }', o: '10', y: 'fee(int) is an overload, so fee() is still unimplemented.' }]
},
9: { name: 'Packages & interfaces',
out: [
{ c: `interface Shape { double area(); }
class Sq implements Shape { public double area() { return 16; } }
class Tri implements Shape { public double area() { return 6; } }
Shape[] s = { new Sq(), new Tri() };
System.out.println(s[0].area() + s[1].area());`, o: '22.0', w: ['166', '22', '16.06.0'], y: 'Two doubles added: 16.0 + 6.0.' },
{ c: `interface Greeter {
    String name();
    default String greet() { return "Hello, " + name(); }
}
class Bn implements Greeter { public String name() { return "Rafi"; } }
System.out.println(new Bn().greet());`, o: 'Hello, Rafi', w: ['Hello, null', 'Rafi', 'Compile error'], y: 'The default method calls the class’s own name().' },
{ c: `interface Limits { int MAX = 5; }
class Game implements Limits {
    int lives() { return MAX - 2; }
}
System.out.println(new Game().lives() + Limits.MAX);`, o: '8', w: ['35', '3', 'Compile error'], y: 'Interface fields are constants: 3 + 5.' },
{ c: `interface MathOps {
    static int twice(int x) { return x * 2; }
}
System.out.println(MathOps.twice(21));`, o: '42', w: ['21', 'Compile error', '2121'], y: 'A static interface method is called through the interface name.' },
{ c: `interface Swim { default String move() { return "swim"; } }
interface Fly { String sound(); }
class Duck implements Swim, Fly {
    public String sound() { return "quack"; }
}
Duck d = new Duck();
System.out.println(d.move() + " " + d.sound());`, o: 'swim quack', w: ['quack swim', 'Compile error', 'swim'], y: 'A class can implement several interfaces.' },
{ c: `import java.util.Arrays;
class Box implements Comparable<Box> {
    int w;
    Box(int w) { this.w = w; }
    public int compareTo(Box o) { return w - o.w; }
}
Box[] b = { new Box(5), new Box(2), new Box(8) };
Arrays.sort(b);
System.out.println(b[0].w + " " + b[2].w);`, o: '2 8', w: ['5 8', '8 2', '2 5'], y: 'Arrays.sort uses compareTo: smallest w first.' },
{ c: `java.util.ArrayList<String> list = new java.util.ArrayList<>();
list.add("x");
list.add("y");
System.out.println(list.size() + " " + list.get(1));`, o: '2 y', w: ['2 x', '1 y', 'Compile error'], y: 'A fully qualified name (package.Class) works without an import.' }],
fill: [
{ c: `interface Payable { int amount(); }
class Bill ___ Payable {
    public int amount() { return 250; }
}
Payable p = new Bill();
System.out.println(p.amount());`, a: 'implements', w: ['extends', 'inherits', 'uses'], o: '250', y: 'A class implements an interface.' },
{ c: `___ java.util.Arrays;
int[] a = {3, 1, 2};
Arrays.sort(a);
System.out.println(Arrays.toString(a));`, a: 'import', w: ['include', 'package', 'using'], o: '[1, 2, 3]', y: 'import lets you use a class from another package by its short name.' },
{ c: `interface Light {
    void on();
    ___ void blink() { on(); on(); }
}
class Led implements Light { public void on() { System.out.print("*"); } }
new Led().blink();`, a: 'default', w: ['static', 'abstract', 'final'], o: '**', y: 'A default method has a body and can call the other methods.' },
{ c: `interface Shape { double area(); }
class Circle implements Shape {
    double r = 1;
    ___ double area() { return 3 * r * r; }
}
System.out.println(new Circle().area());`, a: 'public', w: ['private', 'protected', 'static'], o: '3.0', y: 'Interface methods are public, so the implementation must be public.' },
{ c: `interface A { default String hi() { return "A"; } }
interface B { default String hi() { return "B"; } }
class C implements A, B {
    public String hi() { return A.___.hi() + "B"; }
}
System.out.println(new C().hi());`, a: 'super', w: ['this', 'class', 'super()'], o: 'AB', y: 'A.super.hi() calls interface A’s default version.' },
{ c: `class Item implements Comparable<Item> {
    int price;
    Item(int p) { price = p; }
    public int ___(Item o) { return price - o.price; }
}
System.out.println(new Item(9).compareTo(new Item(4)));`, a: 'compareTo', w: ['compare', 'equals', 'sort'], o: '5', y: 'Comparable<T> needs int compareTo(T other).' }],
bug: [
{ c: `interface Flyer { void fly(); }
class Plane implements Flyer {
    void fly() { System.out.println("takeoff"); }
}
new Plane().fly();`, l: 3, f: '    public void fly() { System.out.println("takeoff"); }', o: 'takeoff', y: 'Interface methods are public; the class cannot make fly() less visible.' },
{ c: `interface Shape { double area(); }
class Sq implements Shape { public double area() { return 9; } }
Shape s = new Shape();
System.out.println(s.area());`, l: 3, f: 'Shape s = new Sq();', o: '9.0', y: 'An interface cannot be instantiated.' },
{ c: `interface Speaker { String talk(); }
class Robot implements Speaker {
    public String talk() { return "beep"; }
}
Speaker s = new Robot();
System.out.println(s.Talk());`, l: 6, f: 'System.out.println(s.talk());', o: 'beep', y: 'Names are case-sensitive: the method is talk().' },
{ c: `int[] a = {4, 2, 7};
Arrays.sort(a);
System.out.println(a[0]);`, l: 2, f: 'java.util.Arrays.sort(a);', o: '2', y: 'Arrays lives in java.util: import it or use the full name.' },
{ c: `interface Animal { String sound(); }
class Cow implements Animal {
    public String sound() { return "moo"; }
}
class Hen extends Animal {
    public String sound() { return "cluck"; }
}
System.out.println(new Hen().sound());`, l: 5, f: 'class Hen implements Animal {', o: 'cluck', y: 'A class implements an interface; extends is for classes.' }]
},
10: { name: 'Exception handling',
out: [
{ c: `try {
    int x = 10 / 0;
    System.out.print("A");
} catch (ArithmeticException e) {
    System.out.print("B");
} finally {
    System.out.print("C");
}
System.out.print("D");`, o: 'BCD', w: ['ABCD', 'BC', 'BD'], y: 'A is skipped, the catch prints B, finally prints C, and the program goes on.' },
{ c: `static int f() {
    try {
        return 1;
    } finally {
        System.out.print("F ");
    }
}

System.out.println(f());`, o: 'F 1', w: ['1', '1 F', 'F'], y: 'finally runs before the method actually returns.' },
{ c: `static void c() { throw new IllegalStateException("bad"); }
static void b() { c(); System.out.print("b "); }

try {
    b();
} catch (RuntimeException e) {
    System.out.print("caught " + e.getMessage());
}`, o: 'caught bad', w: ['b caught bad', 'caught IllegalStateException', 'caught null'], y: 'The exception leaves c() and b() at once and is caught in main.' },
{ c: `class LowBalanceException extends Exception {
    LowBalanceException(String m) { super(m); }
}
static void withdraw(int bal, int amt) throws LowBalanceException {
    if (amt > bal) throw new LowBalanceException("need " + (amt - bal));
    System.out.print("ok ");
}
try { withdraw(500, 200); withdraw(500, 800); }
catch (LowBalanceException e) { System.out.print(e.getMessage()); }`, o: 'ok need 300', w: ['need 300', 'ok ok', 'ok need 800'], y: 'The first call succeeds; the second throws with the message "need 300".' },
{ c: `String[] data = {"12", "x", null};
int good = 0, bad = 0;
for (String s : data) {
    try {
        Integer.parseInt(s.trim());
        good++;
    } catch (NumberFormatException | NullPointerException e) {
        bad++;
    }
}
System.out.println(good + " " + bad);`, o: '1 2', w: ['1 1', '2 1', '0 3'], y: '"x" fails to parse and null fails at trim(); one multi-catch handles both.' },
{ c: `class Res implements AutoCloseable {
    Res() { System.out.print("open "); }
    public void close() { System.out.print("close "); }
}
try (Res r = new Res()) {
    System.out.print("use ");
}`, o: 'open use close', w: ['open close use', 'use', 'open use'], y: 'try-with-resources closes the resource automatically at the end.' },
{ c: `try {
    try {
        throw new RuntimeException("x");
    } finally {
        System.out.print("inner ");
    }
} catch (RuntimeException e) {
    System.out.print("outer");
}`, o: 'inner outer', w: ['outer inner', 'outer', 'inner'], y: 'The inner finally runs on the way out, then the outer catch.' }],
fill: [
{ c: `try {
    int[] a = new int[2];
    a[5] = 1;
} catch (___ e) {
    System.out.println("index problem");
}`, a: 'ArrayIndexOutOfBoundsException', w: ['ArithmeticException', 'NullPointerException', 'NumberFormatException'], o: 'index problem', y: 'a[5] on a 2-element array throws ArrayIndexOutOfBoundsException.' },
{ c: `static void check(int age) {
    if (age < 0) ___ new IllegalArgumentException("negative");
}

try {
    check(-3);
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}`, a: 'throw', w: ['throws', 'return', 'catch'], o: 'negative', y: 'throw raises an exception; throws only declares one.' },
{ c: `static void read() ___ Exception {
    throw new Exception("disk");
}

try { read(); } catch (Exception e) { System.out.println(e.getMessage()); }`, a: 'throws', w: ['throw', 'catch', 'extends'], o: 'disk', y: 'A method that may throw a checked exception must declare it with throws.' },
{ c: `try {
    System.out.print("A");
    throw new RuntimeException();
} catch (RuntimeException e) {
    System.out.print("B");
} ___ {
    System.out.print("C");
}`, a: 'finally', w: ['else', 'catch', 'end'], o: 'ABC', y: 'finally always runs, error or not.' },
{ c: `class AgeException extends ___ {
    AgeException(String m) { super(m); }
}
try { throw new AgeException("too young"); }
catch (AgeException e) { System.out.println(e.getMessage()); }`, a: 'Exception', w: ['Object', 'String', 'Catchable'], o: 'too young', y: 'A custom checked exception extends Exception.' },
{ c: `String s = "42a";
try {
    int n = Integer.parseInt(s);
    System.out.println(n);
} catch (___ e) {
    System.out.println("not a number");
}`, a: 'NumberFormatException', w: ['ArithmeticException', 'ArrayIndexOutOfBoundsException', 'NullPointerException'], o: 'not a number', y: 'parseInt throws NumberFormatException for text that is not a number.' }],
bug: [
{ c: `static int divide(int a, int b) {
    return a / b;
}

try {
    System.out.println(divide(8, 0));
} catch (NullPointerException e) {
    System.out.println("cannot divide");
}`, l: 7, f: '} catch (ArithmeticException e) {', o: 'cannot divide', y: 'Dividing by zero throws ArithmeticException, which this catch does not match.' },
{ c: `static void load() {
    throw new Exception("missing file");
}

try { load(); } catch (Exception e) { System.out.println(e.getMessage()); }`, l: 1, f: 'static void load() throws Exception {', o: 'missing file', y: 'A checked exception must be declared with throws (or caught inside).' },
{ c: `int[] marks = {80, 90, 70};
int total = 0;
try {
    for (int i = 0; i <= marks.length; i++) total += marks[i];
} catch (ArrayIndexOutOfBoundsException e) {
    total = -1;
}
System.out.println(total);`, l: 4, f: '    for (int i = 0; i < marks.length; i++) total += marks[i];', o: '240', y: 'The loop runs one step too far; the catch only hides the real bug.' },
{ c: `class InvalidMarkException extends Exception {
    InvalidMarkException(String m) { super(m); }
}
static void set(int m) throws InvalidMarkException {
    if (m > 100) new InvalidMarkException("over 100");
    System.out.println("set " + m);
}

try { set(120); } catch (InvalidMarkException e) { System.out.println(e.getMessage()); }`, l: 5, f: '    if (m > 100) throw new InvalidMarkException("over 100");', o: 'over 100', y: 'Creating an exception object does nothing until you throw it.' },
{ c: `try {
    int n = Integer.parseInt("x9");
    System.out.println(n);
}
System.out.println("after");`, l: 4, f: '} catch (NumberFormatException e) { System.out.println("bad number"); }', o: 'bad number\nafter', y: 'A try needs a catch or a finally.' }]
},
11: { name: 'Multithreading',
out: [
{ c: `class Worker extends Thread {
    public void run() { System.out.print("work "); }
}
Worker w = new Worker();
w.start();
w.join();
System.out.print("done");`, o: 'work done', w: ['done work', 'done', 'work'], y: 'join() makes main wait until the worker has finished.' },
{ c: `class Task implements Runnable {
    public void run() { System.out.print(Thread.currentThread().getName() + " "); }
}
Thread t = new Thread(new Task(), "T1");
t.run();
t.start();
t.join();`, o: 'main T1', w: ['T1 T1', 'T1 main', 'main main'], y: 'run() is a normal call on the main thread; start() makes a new thread.' },
{ c: `class Counter {
    int n = 0;
    synchronized void inc() { n++; }
}
Counter c = new Counter();
Thread a = new Thread(() -> { for (int i = 0; i < 1000; i++) c.inc(); });
Thread b = new Thread(() -> { for (int i = 0; i < 1000; i++) c.inc(); });
a.start(); b.start();
a.join(); b.join();
System.out.println(c.n);`, o: '2000', w: ['1000', 'Less than 2000', 'Any number up to 2000'], y: 'synchronized lets one thread at a time run inc(), so no update is lost.' },
{ c: `Thread t = new Thread(() -> { });
System.out.print(t.getState() + " ");
t.start();
t.join();
System.out.print(t.getState());`, o: 'NEW TERMINATED', w: ['RUNNABLE TERMINATED', 'NEW RUNNABLE', 'NEW DEAD'], y: 'Before start() a thread is NEW; after it finishes it is TERMINATED.' },
{ c: `Thread t = new Thread(() -> { });
System.out.print(t.isAlive() + " ");
t.start();
t.join();
System.out.print(t.isAlive());`, o: 'false false', w: ['false true', 'true false', 'true true'], y: 'Alive only between start() and the end of run().' },
{ c: `Thread slow = new Thread(() -> {
    try { Thread.sleep(200); } catch (InterruptedException e) { }
    System.out.print("slow ");
});
slow.start();
slow.join();
System.out.print("fast");`, o: 'slow fast', w: ['fast slow', 'fast', 'slow'], y: 'join() waits for the sleeping thread to finish.' },
{ c: `Thread t = new Thread(() -> { }, "Downloader");
t.setName("Saver");
System.out.println(t.getName());`, o: 'Saver', w: ['Downloader', 'Thread-0', 'main'], y: 'setName replaces the name given in the constructor.' }],
fill: [
{ c: `class Hello extends Thread {
    public void run() { System.out.print(Thread.currentThread().getName() + " "); }
}
Hello h = new Hello();
h.setName("H");
h.___();
h.join();
System.out.print("bye");`, a: 'start', w: ['run', 'begin', 'execute'], o: 'H bye', y: 'Only start() runs the code on the new thread; run() would print main.' },
{ c: `class Job implements ___ {
    public void run() { System.out.print("job"); }
}
Thread t = new Thread(new Job());
t.start();
t.join();`, a: 'Runnable', w: ['Thread', 'Callable', 'Runner'], o: 'job', y: 'A task for a Thread implements Runnable (one method: run).' },
{ c: `class Account {
    int balance = 0;
    ___ void add(int x) { balance += x; }
}
Account acc = new Account();
Thread a = new Thread(() -> { for (int i = 0; i < 10000; i++) acc.add(1); });
Thread b = new Thread(() -> { for (int i = 0; i < 10000; i++) acc.add(1); });
a.start(); b.start(); a.join(); b.join();
System.out.println(acc.balance);`, a: 'synchronized', w: ['static', 'volatile', 'thread'], o: '20000', y: 'synchronized makes balance += x safe when two threads call it.' },
{ c: `Thread t = new Thread(() -> System.out.print("A"));
t.start();
t.___();
System.out.print("B");`, a: 'join', w: ['wait', 'sleep', 'end'], o: 'AB', y: 'join() waits for t to finish, so A always comes first.' },
{ c: `try {
    Thread.___(100);
    System.out.println("woke up");
} catch (InterruptedException e) { }`, a: 'sleep', w: ['wait', 'pause', 'join'], o: 'woke up', y: 'Thread.sleep(ms) pauses the current thread.' },
{ c: `Thread t = new Thread(() -> { });
System.out.println(t.___());`, a: 'getState', w: ['isAlive', 'getName', 'state'], o: 'NEW', y: 'getState() reports the life-cycle state.' }],
bug: [
{ c: `class Printer extends Thread {
    public void run() { System.out.print(Thread.currentThread().getName()); }
}
Printer p = new Printer();
p.setName("P");
p.run();`, l: 6, f: 'p.start();', o: 'P', y: 'Calling run() directly runs it on main; start() starts the thread.' },
{ c: `class Counter {
    int n = 0;
    void inc() { n++; }
}
Counter c = new Counter();
Thread a = new Thread(() -> { for (int i = 0; i < 1000000; i++) c.inc(); });
Thread b = new Thread(() -> { for (int i = 0; i < 1000000; i++) c.inc(); });
a.start(); b.start(); a.join(); b.join();
System.out.println(c.n);`, l: 3, f: '    synchronized void inc() { n++; }', o: '2000000', y: 'n++ is read-add-write; two threads lose updates without synchronized.' },
{ c: `class Task implements Runnable {
    public void run() { System.out.print("task"); }
}
Thread t = new Thread(Task);
t.start();
t.join();`, l: 4, f: 'Thread t = new Thread(new Task());', o: 'task', y: 'The Thread needs a Runnable object, not the class name.' },
{ c: `class Saver implements Runnable {
    public void run() { System.out.print("saved"); }
}
Saver s = new Saver();
s.start();`, l: 5, f: 'new Thread(s).start();', o: 'saved', y: 'A Runnable has no start(); wrap it in a Thread.' },
{ c: `try {
    Thread.sleep(-5);
    System.out.println("rested");
} catch (InterruptedException e) { }`, l: 2, f: '    Thread.sleep(5);', o: 'rested', y: 'A negative time throws IllegalArgumentException.' }]
},
12: { name: 'Strings & big numbers',
out: [
{ c: `String a = "hello";
String b = "hello";
String c = new String("hello");
System.out.println((a == b) + " " + (a == c) + " " + a.equals(c));`, o: 'true false true', w: ['true true true', 'false false true', 'true false false'], y: 'Literals share one pooled object; new String makes another; equals compares text.' },
{ c: `String s = "Bangladesh";
System.out.println(s.substring(4, 7).toUpperCase());`, o: 'LAD', w: ['LADE', 'GLA', 'lad'], y: 'Indexes 4, 5 and 6 are "lad", then upper-cased.' },
{ c: `String s = "a,b,,c";
String[] parts = s.split(",");
System.out.println(parts.length + " " + parts[2].isEmpty());`, o: '4 true', w: ['3 false', '4 false', '3 true'], y: 'Two commas in a row give an empty string between them.' },
{ c: `StringBuilder sb = new StringBuilder("java");
sb.append("!").insert(0, "I love ").reverse();
System.out.println(sb);`, o: '!avaj evol I', w: ['I love java!', '!java I love', 'avaj evol I!'], y: '"I love java!" is built, then reversed in place.' },
{ c: `String s = "Dhaka";
s.concat(" city");
s = s + "!";
System.out.println(s);`, o: 'Dhaka!', w: ['Dhaka city!', 'Dhaka city', 'Dhaka'], y: 'concat returns a new String that is thrown away; only s + "!" is stored.' },
{ c: `String w = "racecar";
boolean pal = true;
for (int i = 0; i < w.length() / 2; i++)
    if (w.charAt(i) != w.charAt(w.length() - 1 - i)) pal = false;
System.out.println(pal + " " + w.indexOf('c') + " " + w.lastIndexOf('c'));`, o: 'true 2 4', w: ['true 2 2', 'false 2 4', 'true 3 4'], y: 'racecar reads the same both ways; c is at 2 and 4.' },
{ c: `import java.math.BigInteger;
BigInteger a = new BigInteger("99999999999999999999");
BigInteger b = a.add(BigInteger.ONE);
System.out.println(b);`, o: '100000000000000000000', w: ['99999999999999999999', '1.0E20', 'Compile error'], y: 'BigInteger has no size limit: every digit is exact.' }],
fill: [
{ c: `String s = "Programming";
System.out.println(s.___(0, 7));`, a: 'substring', w: ['charAt', 'indexOf', 'split'], o: 'Program', y: 'substring(0, 7) takes indexes 0 to 6.' },
{ c: `String a = "Java";
String b = new String("Java");
if (a.___(b)) System.out.println("same text");`, a: 'equals', w: ['compareTo', 'length', 'charAt'], o: 'same text', y: 'equals compares the characters and returns a boolean.' },
{ c: `StringBuilder sb = new StringBuilder();
for (int i = 1; i <= 3; i++) sb.___(i);
System.out.println(sb);`, a: 'append', w: ['add', 'concat', 'insert'], o: '123', y: 'StringBuilder grows with append().' },
{ c: `String csv = "red;green;blue";
String[] colors = csv.split(___);
System.out.println(colors.length);`, a: '";"', w: ['","', '" "', "';'"], o: '3', y: 'split takes the separator as a String.' },
{ c: `String s = "  hi there  ";
System.out.println("[" + s.___() + "]");`, a: 'trim', w: ['toUpperCase', 'length', 'clean'], o: '[hi there]', y: 'trim() removes spaces at both ends only.' },
{ c: `String num = "305";
int digit = num.charAt(2) - ___;
System.out.println(digit * 2);`, a: "'0'", w: ['0', '"0"', "'5'"], o: '10', y: 'A digit char minus \'0\' gives its number value: \'5\' − \'0\' = 5.' }],
bug: [
{ c: `String a = "OOP";
String b = new String("OOP");
if (a == b) System.out.println("equal");
else System.out.println("different");`, l: 3, f: 'if (a.equals(b)) System.out.println("equal");', o: 'equal', y: '== compares references; equals compares the text.' },
{ c: `String s = "hello";
s.toUpperCase();
System.out.println(s);`, l: 2, f: 's = s.toUpperCase();', o: 'HELLO', y: 'Strings never change; keep the new String the method returns.' },
{ c: `String s = "Java";
char last = s.charAt(s.length());
System.out.println(last);`, l: 2, f: 'char last = s.charAt(s.length() - 1);', o: 'a', y: 'The last index is length() − 1.' },
{ c: `String name = "Mina";
int n = name.length;
System.out.println(n);`, l: 2, f: 'int n = name.length();', o: '4', y: 'For a String, length() is a method (arrays use length).' },
{ c: `String s = "";
for (int i = 0; i < 3; i++) s.concat("ab");
System.out.println(s.length());`, l: 2, f: 'for (int i = 0; i < 3; i++) s = s.concat("ab");', o: '6', y: 'concat returns a new String; without s = … nothing is kept.' }]
},
13: { name: 'GUI, graphics, databases & Spring',
out: [
{ c: `interface Handler { void handle(); }
class Button {
    Handler h;
    void setOnAction(Handler h) { this.h = h; }
    void click() { h.handle(); }
}
Button b = new Button();
b.setOnAction(() -> System.out.print("clicked "));
System.out.print("ready ");
b.click();
b.click();`, o: 'ready clicked clicked', w: ['clicked ready clicked', 'ready clicked', 'clicked clicked ready'], y: 'Registering a handler does not run it; it runs on each click.' },
{ c: `class FakeResultSet {
    String[] names = {"Ana", "Rafi"};
    int row = -1;
    boolean next() { row++; return row < names.length; }
    String getString() { return names[row]; }
}
FakeResultSet rs = new FakeResultSet();
while (rs.next()) System.out.print(rs.getString() + " ");`, o: 'Ana Rafi', w: ['Rafi', 'Ana', 'Ana Rafi null'], y: 'Like a JDBC ResultSet, the cursor starts before the first row; next() moves it.' },
{ c: `int x = 0;
for (int frame = 1; frame <= 4; frame++) {
    x += 5;
    if (x > 12) x = 0;
}
System.out.println(x);`, o: '5', w: ['20', '0', '15'], y: 'Like an animation loop: 5, 10, 15 → back to 0, then 5.' },
{ c: `int[] clicks = {0};
Runnable onClick = () -> clicks[0]++;
onClick.run();
onClick.run();
onClick.run();
System.out.println("Clicked " + clicks[0] + " times");`, o: 'Clicked 3 times', w: ['Clicked 0 times', 'Clicked 1 times', 'Compile error'], y: 'Each run() of the lambda adds one, like an event handler.' },
{ c: `String sql = "INSERT INTO student (id, name, cgpa) VALUES (?, ?, ?)";
int marks = 0;
for (char c : sql.toCharArray()) if (c == '?') marks++;
System.out.println(marks + " parameters");`, o: '3 parameters', w: ['1 parameters', '0 parameters', '6 parameters'], y: 'A PreparedStatement has one ? for each value, filled by setInt, setString and so on.' },
{ c: `interface Repo { String find(); }
class DbRepo implements Repo { public String find() { return "from DB"; } }
class Service {
    private final Repo repo;
    Service(Repo repo) { this.repo = repo; }
    String get() { return "Service " + repo.find(); }
}
System.out.println(new Service(new DbRepo()).get());`, o: 'Service from DB', w: ['from DB', 'Service null', 'Compile error'], y: 'Constructor injection: the Service is handed its Repo, as Spring does.' }],
fill: [
{ c: `Button btn = new Button("Save");
btn.___(e -> System.out.println("saved"));`, a: 'setOnAction', w: ['onClick', 'setOnClick', 'addHandler'], g: 'Print “saved” when the button is clicked.', k: 'none', y: 'In JavaFX a Button’s click handler is set with setOnAction.' },
{ c: `Scene scene = new Scene(root, 400, 300);
stage.___(scene);
stage.show();`, a: 'setScene', w: ['add', 'setRoot', 'show'], g: 'Put the scene on the window.', k: 'none', y: 'A Stage shows one Scene: stage.setScene(scene).' },
{ c: `VBox box = new VBox(10);
box.___().addAll(new Label("Name"), new TextField());`, a: 'getChildren', w: ['getItems', 'children', 'add'], g: 'Add two controls to the VBox.', k: 'none', y: 'Layout panes keep their controls in getChildren().' },
{ c: `PreparedStatement ps = con.___("SELECT name FROM student WHERE id = ?");
ps.setInt(1, 7);
ResultSet rs = ps.executeQuery();`, a: 'prepareStatement', w: ['createStatement', 'prepare', 'executeQuery'], g: 'Run a safe query with a ? parameter.', k: 'jdbc', y: 'Connection.prepareStatement(sql) makes a PreparedStatement.' },
{ c: `ResultSet rs = st.executeQuery("SELECT name FROM student");
while (rs.___()) {
    System.out.println(rs.getString("name"));
}`, a: 'next', w: ['hasNext', 'nextRow', 'read'], g: 'Print every name in the result.', k: 'jdbc', y: 'rs.next() moves to the next row and returns false at the end.' },
{ c: `PreparedStatement ps = con.prepareStatement("UPDATE student SET cgpa = ? WHERE id = ?");
ps.setDouble(1, 3.75);
ps.setInt(2, 7);
int changed = ps.___();`, a: 'executeUpdate', w: ['executeQuery', 'execute', 'update'], g: 'Run the UPDATE and get the number of changed rows.', k: 'jdbc', y: 'executeUpdate() runs INSERT/UPDATE/DELETE and returns the row count.' },
{ c: `GraphicsContext gc = canvas.___();
gc.fillOval(10, 10, 50, 50);`, a: 'getGraphicsContext2D', w: ['getContext', 'getGraphics', 'draw'], g: 'Draw a circle on the Canvas.', k: 'none', y: 'A JavaFX Canvas draws through its GraphicsContext.' },
{ c: `@___
public class HelloController {
    @GetMapping("/hello")
    public String hi() { return "Hello"; }
}`, a: 'RestController', w: ['Override', 'Entity', 'Main'], g: 'Make Spring answer /hello with the text Hello.', k: 'none', y: '@RestController marks a class whose methods answer web requests.' }],
bug: [
{ c: `ResultSet rs = st.executeQuery("SELECT name FROM student");
System.out.println(rs.getString("name"));`, l: 2, f: 'if (rs.next()) System.out.println(rs.getString("name"));', g: 'Print the first student’s name.', k: 'none', y: 'The cursor starts before the first row: call next() first.' },
{ c: `public void start(Stage stage) {
    Label msg = new Label("Hello");
    Scene scene = new Scene(new StackPane(msg), 300, 200);
    stage.setScene(scene);
}`, l: 4, f: '    stage.setScene(scene); stage.show();', g: 'Open a window that says Hello.', k: 'none', y: 'Nothing appears until stage.show() is called.' },
{ c: `PreparedStatement ps = con.prepareStatement("SELECT * FROM student WHERE name = ?");
ps.setString(0, "Rafi");
ResultSet rs = ps.executeQuery();`, l: 2, f: 'ps.setString(1, "Rafi");', g: 'Find the student named Rafi.', k: 'none', y: 'JDBC parameters are numbered from 1, not 0.' },
{ c: `Label label = new Label("...");
Button btn = new Button("Greet");
btn.setOnAction(e -> label.setText = "Hi");`, l: 3, f: 'btn.setOnAction(e -> label.setText("Hi"));', g: 'Show Hi in the label when the button is clicked.', k: 'none', y: 'setText is a method: call it with brackets.' }]
}
};
