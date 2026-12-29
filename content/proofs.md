Proof laboratory. "# id | title", then lesson: and statement:, optional text, then one question.

# sqrt2 | The square root of 2 is irrational
lesson: numbers
statement: There are no integers $p,q$ with $\left(\frac pq\right)^2=2$.
Method: contradiction. Assume the opposite and follow it until something impossible appears.
Q proof 2 | Build the argument.
> Suppose $\sqrt2=\frac pq$ with $p,q$ integers and the fraction in lowest terms.
> Then $p^2=2q^2$, so $p^2$ is even.
> Hence $p$ is even, because the square of an odd number is odd. Write $p=2m$.
> Then $4m^2=2q^2$, so $q^2=2m^2$ and $q$ is even too.
> So $p$ and $q$ share the factor 2, which contradicts "lowest terms".
x> Since $p^2$ is even, $q^2$ must be odd. :: Nothing forces this. In fact $q$ turns out to be even as well.
! The contradiction shows that the assumption was false, so $\sqrt2$ is irrational.

# one-equals-two | Proof that 1 = 2
lesson: algebra
statement: $1=2$ (this is false, of course).
Something in this argument is not allowed. Find the line.
Q error 1 | Which line is invalid?
> Let $a=b$ with $a\neq0$.
> Multiply by $a$: $a^2=ab$.
> Subtract $b^2$: $a^2-b^2=ab-b^2$.
> Factor: $(a-b)(a+b)=b(a-b)$.
>! Divide both sides by $a-b$: $a+b=b$. :: Since $a=b$, the factor $a-b$ is 0, and dividing by zero is not allowed.
> With $a=b$ this says $2b=b$, so $2=1$.

# quadratic | Deriving the quadratic formula
lesson: equations
statement: If $ax^2+bx+c=0$ with $a\ne0$ and $b^2-4ac\ge0$, then $x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}$.
Q order 2 | Put the steps in order.
> Divide by $a$: $x^2+\frac bax=-\frac ca$.
> Add $\left(\frac b{2a}\right)^2$ to both sides to complete the square.
> Write the left side as $\left(x+\frac b{2a}\right)^2$ and the right side as $\frac{b^2-4ac}{4a^2}$.
> Take square roots: $x+\frac b{2a}=\pm\frac{\sqrt{b^2-4ac}}{2a}$.
> Subtract $\frac b{2a}$.
! Every quadratic formula in the world is this one act of completing the square. (Whether $\sqrt{4a^2}$ is $2a$ or $-2a$ does not matter because of the $\pm$.)

# sum-n | Adding the first n numbers
lesson: sequences-sums
statement: $1+2+\dots+n=\frac{n(n+1)}2$ for every positive integer $n$.
Method: induction. Show it for the first case, then show that each case implies the next.
Q proof 2 | Build the proof by induction.
> For $n=1$ both sides equal 1.
> Assume the formula holds for some $n=k$: $1+\dots+k=\frac{k(k+1)}2$.
> Add $k+1$ to both sides: $1+\dots+k+(k+1)=\frac{k(k+1)}2+(k+1)$.
> The right side equals $\frac{(k+1)(k+2)}2$, which is the formula for $n=k+1$.
> By induction the formula holds for every positive integer.
x> Assume the formula holds for $n=k+1$. :: That is what must be proved in this step, so it cannot be assumed.
! The first case tips the first domino. The step shows that each domino knocks over the next.

# limit-linear | A limit from the definition
lesson: limit-idea
statement: $\displaystyle\lim_{x\to3}(2x-5)=1$.
Q blank 2 | Complete the proof. Given $\varepsilon>0$, choose $\delta=$ ___ (type eps for $\varepsilon$). If $0<|x-3|<\delta$ then $|(2x-5)-1|=$ ___ $\cdot|x-3|<2\delta=\varepsilon$.
= eps/2
= 2
~ Simplify $|(2x-5)-1|$ first and factor.
! $|(2x-5)-1|=|2x-6|=2|x-3|$, so $\delta=\frac\varepsilon2$ works.

# limit-unique | A limit is unique
lesson: limit-idea
statement: If $\displaystyle\lim_{x\to a}f(x)=L$ and $\displaystyle\lim_{x\to a}f(x)=M$, then $L=M$.
Q proof 3 | Build the argument by contradiction.
> Suppose $L\neq M$ and let $\varepsilon=\frac{|L-M|}2>0$.
> There is a $\delta_1$ with $|f(x)-L|<\varepsilon$ whenever $0<|x-a|<\delta_1$, and a $\delta_2$ with $|f(x)-M|<\varepsilon$ whenever $0<|x-a|<\delta_2$.
> Choose an $x$ with $0<|x-a|<\min(\delta_1,\delta_2)$. Both inequalities hold for it.
> By the triangle inequality $|L-M|\le|L-f(x)|+|f(x)-M|<2\varepsilon=|L-M|$.
> A number cannot be less than itself, so $L=M$.
x> Let $x=a$, so that $f(a)=L$ and $f(a)=M$. :: The definition never uses $x=a$, and $f(a)$ may not exist.
! The two tolerance bands around $L$ and $M$ do not overlap, but $f(x)$ would have to lie in both.

# diff-cont | Differentiable implies continuous
lesson: differentiability
statement: If $f'(a)$ exists, then $f$ is continuous at $a$.
Q order 2 | Put the proof in order.
> For $x\ne a$ write $f(x)-f(a)=\frac{f(x)-f(a)}{x-a}\cdot(x-a)$.
> As $x\to a$, the first factor tends to $f'(a)$, a finite number.
> The second factor tends to 0.
> By the product law, $f(x)-f(a)\to f'(a)\cdot0=0$.
> Hence $\displaystyle\lim_{x\to a}f(x)=f(a)$, so $f$ is continuous at $a$.
! The finiteness of $f'(a)$ is essential: a number times 0 is 0.

# product-proof | The product rule
lesson: product-quotient
statement: If $f$ and $g$ are differentiable at $x$, then $(fg)'=f'g+fg'$.
Q proof 3 | Build the argument.
> Start from $\dfrac{f(x+h)g(x+h)-f(x)g(x)}h$.
> Subtract and add $f(x)g(x+h)$ in the numerator.
> Group: $\dfrac{f(x+h)-f(x)}h\,g(x+h)+f(x)\,\dfrac{g(x+h)-g(x)}h$.
> Since $g$ is differentiable it is continuous, so $g(x+h)\to g(x)$.
> Let $h\to0$ to obtain $f'(x)g(x)+f(x)g'(x)$.
x> Take the limits of $\frac{f(x+h)}h$ and $\frac{g(x+h)}h$ separately and multiply. :: Those limits usually do not exist, and this would not give the derivative of the product.
! The middle step uses a real theorem: differentiable implies continuous.

# power-rule-proof | The power rule for whole numbers
lesson: basic-rules
statement: $\frac{d}{dx}x^n=nx^{n-1}$ for every positive integer $n$.
Q blank 2 | Complete the proof. By the binomial theorem $(x+h)^n=x^n+$ ___ $h+(\text{terms with a factor }h^2)$. Subtract $x^n$, divide by $h$ and let $h\to0$. Every term that still contains ___ vanishes.
= n x^(n-1)
= h
! What survives is exactly the coefficient of $h$, which is $nx^{n-1}$.
@ positive

# increasing | Positive derivative means increasing
lesson: mvt
statement: If $f'(x)>0$ for all $x$ in an interval, then $f$ is increasing on it.
Q proof 2 | Build the argument.
> Take any two points $p<q$ in the interval.
> $f$ is differentiable, hence continuous, on $[p,q]$, so the Mean Value Theorem applies.
> There is a $c$ in $(p,q)$ with $f(q)-f(p)=f'(c)(q-p)$.
> Both factors on the right are positive.
> So $f(q)>f(p)$, which is what "increasing" means.
x> Since $f'(p)>0$, $f$ is larger at every point to the right of $p$. :: One positive slope controls only points very near $p$.
! This is why the Mean Value Theorem matters: it turns local information into a statement about the whole interval.

# flawed-lhopital | A limit gone wrong
lesson: lhopital
statement: $\displaystyle\lim_{x\to0}\frac{x^2+1}{x+1}=0$ (this is false).
Q error 2 | Find the invalid line.
> We want $\displaystyle\lim_{x\to0}\frac{x^2+1}{x+1}$.
>! By L'Hôpital's rule this equals $\displaystyle\lim_{x\to0}\frac{2x}1$. :: The form at $x=0$ is $\frac11$, which is not indeterminate. The rule needs $\frac00$ or $\frac\infty\infty$.
> $\displaystyle\lim_{x\to0}2x=0$.
> So the limit is 0.

# ftc-proof | The Fundamental Theorem, Part 2
lesson: ftc
statement: If $f$ is continuous on $[a,b]$ and $F'=f$, then $\int_a^bf(x)\,dx=F(b)-F(a)$.
You may use Part 1: $g(x)=\int_a^xf(t)\,dt$ satisfies $g'=f$.
Q order 3 | Put the proof in order.
> Let $g(x)=\int_a^xf(t)\,dt$. By Part 1, $g'(x)=f(x)$.
> So $(F-g)'=f-f=0$ on $(a,b)$.
> By the Mean Value Theorem $F-g$ is constant: $F(x)=g(x)+C$ on $[a,b]$.
> Hence $F(b)-F(a)=g(b)-g(a)$, since $C$ cancels.
> $g(a)=0$, so $F(b)-F(a)=g(b)=\int_a^bf(t)\,dt$.
! The constant of integration cancels. That is why any antiderivative will do.

# parts-paradox | Integration by parts proves 0 = 1
lesson: by-parts
statement: $0=1$ (this is false).
Q error 3 | Find the invalid conclusion.
> Integrate $\int\frac1x\,dx$ by parts with $u=\frac1x$, $dv=dx$.
> Then $du=-\frac1{x^2}\,dx$ and $v=x$.
> So $\int\frac1x\,dx=1+\int\frac1x\,dx$.
>! Subtract $\int\frac1x\,dx$ from both sides: $0=1$. :: An indefinite integral stands for a whole family that differs by constants. The two sides are the same family, so subtracting them gives "some constant", not 0.

# harmonic-proof | The harmonic series diverges
lesson: geometric-harmonic
statement: $\displaystyle\sum_{n=1}^\infty\frac1n$ diverges.
Q mc 2 | Suppose the series converged to $S$. Which step gives a contradiction?
+ $S=\left(1+\frac12\right)+\left(\frac13+\frac14\right)+\dots>\left(\frac12+\frac12\right)+\left(\frac14+\frac14\right)+\dots=S$ :: Every bracket gets strictly smaller, and the new sum is again $1+\frac12+\frac13+\dots=S$. So $S>S$, which is impossible.
- $S=1+\frac12+\frac13+\dots$ has infinitely many terms, so $S$ is infinite :: Infinitely many positive terms can have a finite sum, as $\sum\frac1{2^n}$ shows.
- The terms $\frac1n$ do not tend to 0 :: They do tend to 0, so the divergence test is silent.
! If $S$ were finite, it would be strictly larger than itself.

# geometric-proof | The sum of a geometric series
lesson: geometric-harmonic
statement: For $|r|<1$, $\displaystyle\sum_{n=0}^\infty ar^n=\frac a{1-r}$.
Q blank 2 | Complete the proof. Let $S_n=a+ar+\dots+ar^{n-1}$. Then $S_n-rS_n=a-$ ___ , so $S_n=\dfrac{a(1-r^n)}{1-r}$. Because $|r|<1$, $r^n$ tends to ___ , and $S_n\to\dfrac a{1-r}$.
= a r^n
= 0
! Multiplying by $r$ shifts the sum by one place, so everything cancels except the first and the last term.
@ positive

# riemann-flaw | Rearranging carelessly
lesson: alternating-absolute
statement: $\ln2=\frac12\ln2$ (this is false).
Q error 3 | Find the invalid line.
> $\ln2=1-\frac12+\frac13-\frac14+\frac15-\frac16+\dots$
>! We may add the terms in any order, for example $1-\frac12-\frac14+\frac13-\frac16-\frac18+\dots$ :: The series converges only conditionally. For such series a rearrangement can change the sum. Free reordering is allowed only for absolutely convergent series.
> Group the new order: $\left(1-\frac12\right)-\frac14+\left(\frac13-\frac16\right)-\frac18+\dots$
> This is $\frac12-\frac14+\frac16-\frac18+\dots=\frac12\ln2$.

# orthogonal | Constant length, perpendicular velocity
lesson: vector-functions
statement: If $|\mathbf r(t)|$ is constant, then $\mathbf r(t)\cdot\mathbf r'(t)=0$.
Q order 2 | Put the proof in order.
> Let $|\mathbf r(t)|=c$, so $\mathbf r(t)\cdot\mathbf r(t)=c^2$ for all $t$.
> Differentiate both sides. The right side gives 0.
> By the product rule the left side gives $\mathbf r'\cdot\mathbf r+\mathbf r\cdot\mathbf r'=2\,\mathbf r\cdot\mathbf r'$.
> So $2\,\mathbf r\cdot\mathbf r'=0$ and therefore $\mathbf r\cdot\mathbf r'=0$.
! It explains why velocity on a sphere is tangent to the sphere, and why $\mathbf N\perp\mathbf T$.

# limit-paths | "All lines agree, so the limit exists"
lesson: multivar-limits
statement: $\displaystyle\lim_{(x,y)\to(0,0)}\frac{x^2y}{x^4+y^2}=0$ (this is false).
Q error 2 | Find the invalid line.
> Along $y=mx$ with $m\ne0$ the function is $\dfrac{mx^3}{x^4+m^2x^2}=\dfrac{mx}{x^2+m^2}\to0$.
> Along the axes the function is 0.
>! Every line gives 0, so the limit is 0. :: Lines are not the only paths. Along $y=x^2$ the function equals $\frac12$ everywhere, so the limit does not exist.

# steepest | The gradient is the steepest direction
lesson: gradient
statement: For differentiable $f$ with $\nabla f\ne\mathbf0$, the directional derivative $D_{\mathbf u}f$ is largest in the direction of $\nabla f$, and its value there is $|\nabla f|$.
Q steps 2 | Prove it in stages.
P expr 1 | For a unit vector $\mathbf u$ at angle $t$ to $\nabla f$, write $D_{\mathbf u}f$ in terms of $G=|\nabla f|$ and $t$.
= G cos(t)
~ $\nabla f\cdot\mathbf u=|\nabla f||\mathbf u|\cos t$
! $|\mathbf u|=1$.
P num 1 | For which $t$ in $[0,\pi]$ is this largest?
= 0
! Cosine is at most 1, with equality at 0.
P expr 1 | What is the largest value?
= G
! $G\cos0=G$.

# curl-free | Gradient fields never spin
lesson: curl-div
statement: If $f$ has continuous second partial derivatives, then $\nabla\times(\nabla f)=\mathbf0$.
Q order 2 | Put the proof in order.
> Let $\mathbf F=\nabla f$, so $P=f_x$, $Q=f_y$, $R=f_z$.
> The curl is $\langle R_y-Q_z,\ P_z-R_x,\ Q_x-P_y\rangle$.
> Substitute: $\langle f_{zy}-f_{yz},\ f_{xz}-f_{zx},\ f_{yx}-f_{xy}\rangle$.
> By Clairaut's theorem the mixed partials are equal, because they are continuous.
> So every component is 0.
! The converse needs a region without holes.

# green-area-proof | Area from a walk around the edge
lesson: greens
statement: The area of a region $D$ with positively oriented boundary $C$ is $\frac12\oint_C(x\,dy-y\,dx)$.
Q blank 2 | Complete the proof. Take $P=-\frac y2$ and $Q=$ ___ . Then $Q_x-P_y=\frac12+\frac12=$ ___ , so by Green's theorem $\oint_CP\,dx+Q\,dy=\iint_D1\,dA$, the area.
= x/2
= 1
! Any field with $Q_x-P_y=1$ would do. This choice is the symmetric one.
