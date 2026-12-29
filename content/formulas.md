Formula library. Each entry starts with "@ id | name | category". See docs/CONTENT.md.

@ distributive | Distributive law | Pre-calculus
tex: a(b+c)=ab+ac
sym: $a,b,c$: any real numbers
when: Always, for all real numbers. It applies to a product with a **sum**, not to a product with a product.
why: A rectangle of width $a$ and length $b+c$ can be cut into two rectangles with areas $ab$ and $ac$.
ex: $7\cdot98=7(100-2)=700-14=686$.
rel: special-products, exponent-rules
@ exponent-rules | Exponent rules | Pre-calculus
tex: a^ma^n=a^{m+n}\quad\frac{a^m}{a^n}=a^{m-n}\quad(a^m)^n=a^{mn}\quad(ab)^n=a^nb^n
sym: $a,b$: bases; $m,n$: exponents
when: For $a,b>0$ and all real exponents. For integer exponents any nonzero base is allowed.
why: An exponent counts factors. Multiplying powers puts the factors together, so the counts add.
ex: $\frac{x^7}{x^3x^5}=x^{7-8}=x^{-1}$.
rel: rational-exponent, log-laws
@ rational-exponent | Fractional and negative exponents | Pre-calculus
tex: a^{-n}=\frac1{a^n}\qquad a^{m/n}=\sqrt[n]{a^m}
sym: $a$: base; $n$: a positive integer (index of the root); $m$: an integer
when: $a\ne0$ for negative exponents. For even roots $a\ge0$.
why: These meanings are forced on us if $a^ma^n=a^{m+n}$ is to stay true: $a^{1/2}a^{1/2}=a$, so $a^{1/2}$ must be $\sqrt a$.
ex: $27^{2/3}=(\sqrt[3]{27})^2=9$.
rel: exponent-rules, power-rule
@ special-products | Special products and factoring | Pre-calculus
tex: a^2-b^2=(a-b)(a+b)\quad(a\pm b)^2=a^2\pm2ab+b^2\quad a^3\mp b^3=(a\mp b)(a^2\pm ab+b^2)
sym: $a,b$: any expressions
when: Always. Note that $a^2+b^2$ has no factorisation with real linear factors.
why: Expand the right-hand sides. The middle terms cancel or combine.
ex: $\frac{x^2-9}{x-3}=x+3$ for $x\ne3$.
rel: quadratic-formula, distributive
@ quadratic-formula | Quadratic formula | Pre-calculus
tex: ax^2+bx+c=0\ \Rightarrow\ x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}
sym: $a,b,c$: coefficients; $b^2-4ac$: the discriminant
when: $a\neq0$. Real solutions exist only if the discriminant is not negative.
why: It is the result of completing the square on the general quadratic. The solutions sit symmetrically about $x=-\frac b{2a}$.
ex: $x^2-4x+1=0$ gives $x=2\pm\sqrt3$.
rel: special-products
@ absolute-value | Absolute value as distance | Pre-calculus
tex: |x-a|<c\iff a-c<x<a+c
sym: $a$: centre; $c$: the allowed distance; $x$: the unknown
when: $c>0$. If $c\le0$ there is no solution.
why: $|x-a|$ is the distance between $x$ and $a$ on the number line. The definition of a limit uses exactly this form.
ex: $|x-4|<2$ means $2<x<6$.
rel: limit-def
@ slope | Slope of a line | Pre-calculus
tex: m=\frac{y_2-y_1}{x_2-x_1}
sym: $(x_1,y_1),(x_2,y_2)$: two points on the line; $m$: slope
when: $x_1\neq x_2$. A vertical line has no slope.
why: Rise divided by run: how far the line climbs for each unit to the right.
ex: Through $(1,2)$ and $(3,8)$: $m=\frac62=3$.
rel: point-slope, average-rate
@ point-slope | Point-slope form | Pre-calculus
tex: y-y_1=m(x-x_1)
sym: $m$: slope; $(x_1,y_1)$: a known point
when: Any line that is not vertical.
why: It says that the slope from the known point to any other point of the line is always $m$.
ex: Slope 3 through $(1,2)$: $y=2+3(x-1)=3x-1$.
rel: slope, tangent-line
@ distance-2d | Distance in the plane | Pre-calculus
tex: d=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}
sym: $(x_1,y_1),(x_2,y_2)$: the two points; $d$: distance
when: Always, in a rectangular coordinate system with equal scales.
why: Pythagoras: the horizontal and vertical differences are the legs, and the distance is the hypotenuse.
ex: From $(1,2)$ to $(4,6)$: $\sqrt{9+16}=5$.
rel: circle, distance-3d
@ circle | Equation of a circle | Pre-calculus
tex: (x-h)^2+(y-k)^2=r^2
sym: $(h,k)$: centre; $r$: radius
when: $r>0$.
why: It says that the distance from $(x,y)$ to the centre is $r$.
ex: $x^2+y^2-6x+4y=12$ becomes $(x-3)^2+(y+2)^2=25$.
rel: distance-2d, sphere
@ function-def | Function | Pre-calculus
tex: f:D\to\mathbb R,\quad x\mapsto f(x)
sym: $D$: domain, the allowed inputs; $f(x)$: the single output for the input $x$
when: Each input must have exactly one output (vertical line test).
why: A function is a reliable machine: the same input always gives the same output.
ex: $f(x)=\sqrt{x+4}$ has domain $[-4,\infty)$ and range $[0,\infty)$.
rel: composition, inverse-function
@ composition | Composition of functions | Pre-calculus
tex: (f\circ g)(x)=f(g(x))
sym: $g$: inner function, applied first; $f$: outer function
when: $g(x)$ must lie in the domain of $f$.
why: The output of one machine is fed into the next. The order matters.
ex: $f(x)=x^2,\ g(x)=x+3$: $f(g(x))=(x+3)^2$ but $g(f(x))=x^2+3$.
rel: chain-rule, inverse-function
@ inverse-function | Inverse function | Pre-calculus
tex: f^{-1}(y)=x\iff f(x)=y
sym: $f^{-1}$: the inverse, **not** $\frac1f$
when: $f$ must be one-to-one (horizontal line test). If it is not, restrict its domain.
why: It undoes $f$. The graphs are reflections of each other in the line $y=x$.
ex: $f(x)=2x+5$ has $f^{-1}(x)=\frac{x-5}2$.
rel: composition, inverse-deriv
@ transformations | Transformations of graphs | Pre-calculus
tex: y=a\,f\big(b(x-h)\big)+k
sym: $h$: shift right; $k$: shift up; $a$: vertical stretch; $b$: horizontal squeeze
when: Any function. Negative $a$ flips over the $x$-axis, negative $b$ over the $y$-axis.
why: Outside changes act on outputs. Inside changes act on inputs, so they look reversed.
ex: $-2\sqrt{x+3}+1$ is $\sqrt x$ moved left 3, stretched by 2, flipped and raised by 1.
rel: sinusoid, even-odd
@ even-odd | Even and odd functions | Pre-calculus
tex: \text{even: }f(-x)=f(x)\qquad\text{odd: }f(-x)=-f(x)
sym: $f$: a function whose domain is symmetric about 0
when: The equation must hold for **every** $x$ in the domain. Most functions are neither.
why: Even functions have mirror symmetry in the $y$-axis. Odd ones have half-turn symmetry about the origin.
ex: $x^3-x$ is odd, $x^4-3x^2$ is even, $x^2+x$ is neither.
rel: transformations, integral-properties
@ end-behavior | End behaviour of polynomials | Pre-calculus
tex: a_nx^n+\dots+a_0\ \sim\ a_nx^n\quad(x\to\pm\infty)
sym: $a_nx^n$: the leading term, with the highest power
when: Far from the origin. Near the origin the other terms matter.
why: Dividing by $x^n$ makes every other term tend to 0.
ex: $-2x^5+7x^2$ falls on the right and rises on the left.
rel: asymptotes-rational, limit-infinity
@ asymptotes-rational | Asymptotes of rational functions | Pre-calculus
tex: \frac{ax^n+\dots}{bx^m+\dots}\to\begin{cases}0&n<m\\ a/b&n=m\end{cases}
sym: $n,m$: degrees of top and bottom; $a,b$: leading coefficients
when: Horizontal asymptotes. If $n=m+1$ there is a slant one, found by division. Vertical asymptotes occur where the reduced denominator is 0.
why: Far away only the highest powers count.
ex: $\frac{6x^2-x}{2x^2+5}$ has the asymptote $y=3$.
rel: limit-infinity, end-behavior
@ log-def | Definition of a logarithm | Pre-calculus
tex: \log_bx=y\iff b^y=x
sym: $b$: base; $x$: the argument; $y$: the exponent
when: $b>0$, $b\ne1$ and $x>0$. $\ln x$ means base $e$.
why: A logarithm answers the question "which exponent do I need?"
ex: $\log_28=3$ because $2^3=8$.
rel: log-laws, change-of-base
@ log-laws | Laws of logarithms | Pre-calculus
tex: \log(MN)=\log M+\log N\quad\log\tfrac MN=\log M-\log N\quad\log M^p=p\log M
sym: $M,N$: positive numbers; $p$: any real number
when: $M,N>0$. There is no rule for $\log(M+N)$.
why: Logs are exponents, and exponents add when powers are multiplied.
ex: $\ln\frac{x^3}{y}=3\ln x-\ln y$ for $x,y>0$.
rel: log-def, exponent-rules, log-diff
@ change-of-base | Change of base | Pre-calculus
tex: \log_bx=\frac{\ln x}{\ln b}
sym: $b$: old base; $x$: argument
when: $x>0$, $b>0$, $b\neq1$.
why: Take $\ln$ of $b^y=x$ and solve for $y$.
ex: $\log_425=\frac{\ln25}{\ln4}\approx2.32$.
rel: log-def, ln-deriv
@ e-limit | The number e | Pre-calculus
tex: e=\lim_{n\to\infty}\left(1+\frac1n\right)^n\approx2.71828
sym: $n$: number of steps
when: More generally $\left(1+\frac kn\right)^n\to e^k$ for any real $k$.
why: It is the result of 100% growth in one period when the growth is applied continuously.
ex: \$1 at 100% interest, compounded daily, gives about \$2.7146.
rel: exp-deriv, growth-decay, monotone-convergence
@ growth-decay | Exponential growth and decay | Pre-calculus
tex: P(t)=P_0e^{kt}\qquad T_{\text{double}}=\frac{\ln2}{k}
sym: $P_0$: starting amount; $k$: relative rate (negative for decay); $t$: time
when: The rate of change is proportional to the amount present: $P'=kP$. Half-life is $\frac{\ln2}{|k|}$.
why: Equal times multiply the amount by equal factors.
ex: With half-life 4 h, after 12 h the fraction $\left(\frac12\right)^3=\frac18$ is left.
rel: separable, log-def
@ radian | Radian measure | Pre-calculus
tex: \theta=\frac sr\qquad180^\circ=\pi\text{ rad}
sym: $s$: arc length; $r$: radius; $\theta$: angle in radians
when: Always use radians in calculus. The derivative and series formulas fail in degrees.
why: The angle is measured by how far you walk along the rim of a unit circle.
ex: $150^\circ=\frac{5\pi}6$.
rel: unit-circle-def, sinx-over-x
@ unit-circle-def | Sine and cosine on the unit circle | Pre-calculus
tex: (\cos\theta,\ \sin\theta)=\text{point at angle }\theta,\qquad\tan\theta=\frac{\sin\theta}{\cos\theta}
sym: $\theta$: angle, anticlockwise from the positive $x$-axis
when: Every angle. $\tan\theta$ needs $\cos\theta\ne0$.
why: Cosine is how far across you are, sine is how far up.
ex: $\sin\frac{4\pi}3=-\frac{\sqrt3}2$ (third quadrant, reference angle $\frac\pi3$).
rel: pythagorean-id, sohcahtoa
@ sohcahtoa | Trigonometry of right triangles | Pre-calculus
tex: \sin\theta=\frac{\text{opp}}{\text{hyp}}\quad\cos\theta=\frac{\text{adj}}{\text{hyp}}\quad\tan\theta=\frac{\text{opp}}{\text{adj}}
sym: opp, adj: legs opposite and next to $\theta$; hyp: hypotenuse
when: Right triangles, with $\theta$ acute.
why: It is the unit circle, scaled by the hypotenuse.
ex: A ramp with rise 1 and run 12 has $\tan\theta=\frac1{12}$.
rel: unit-circle-def, trig-sub-table
@ sinusoid | Sine waves | Pre-calculus
tex: y=A\sin\big(B(x-C)\big)+D,\quad\text{period }\frac{2\pi}{B}
sym: $|A|$: amplitude; $B$: frequency factor; $C$: shift; $D$: midline
when: $B>0$. Factor out $B$ before you read the shift.
why: One cycle is finished when $B(x-C)$ has grown by $2\pi$.
ex: $3\cos2x-1$ has amplitude 3, period $\pi$ and midline $-1$.
rel: transformations, unit-circle-def
@ reciprocal-trig | Reciprocal trigonometric functions | Pre-calculus
tex: \sec x=\frac1{\cos x}\quad\csc x=\frac1{\sin x}\quad\cot x=\frac{\cos x}{\sin x}
sym: $x$: angle in radians
when: The denominators must not be 0.
why: They shorten expressions that appear constantly, for example $(\tan x)'=\sec^2x$.
ex: $\sec\frac\pi3=2$.
rel: trig-derivs, pythagorean-id
@ pythagorean-id | Pythagorean identities | Pre-calculus
tex: \sin^2x+\cos^2x=1\quad1+\tan^2x=\sec^2x\quad1+\cot^2x=\csc^2x
sym: $x$: any angle for which the functions exist
when: The angles must be the same in every term.
why: $(\cos x,\sin x)$ lies on a circle of radius 1. Divide by $\cos^2x$ or $\sin^2x$ for the other two.
ex: $\int\tan^2x\,dx=\int(\sec^2x-1)\,dx=\tan x-x+C$.
rel: trig-sub-table, power-reduction
@ angle-sum | Sum and difference identities | Pre-calculus
tex: \sin(a\pm b)=\sin a\cos b\pm\cos a\sin b\quad\cos(a\pm b)=\cos a\cos b\mp\sin a\sin b
sym: $a,b$: any angles
when: Always. Note the reversed sign for cosine.
why: They describe what happens when one rotation follows another.
ex: $\sin\frac{5\pi}{12}=\sin\left(\frac\pi4+\frac\pi6\right)=\frac{\sqrt6+\sqrt2}4$.
rel: double-angle, trig-derivs
@ double-angle | Double-angle identities | Pre-calculus
tex: \sin2x=2\sin x\cos x\qquad\cos2x=\cos^2x-\sin^2x=1-2\sin^2x=2\cos^2x-1
sym: $x$: any angle
when: Always.
why: Set $a=b$ in the sum identities.
ex: If $\sin x=\frac35$ in the first quadrant, $\sin2x=\frac{24}{25}$.
rel: angle-sum, half-angle
@ half-angle | Half-angle identities | Pre-calculus
tex: \sin\tfrac x2=\pm\sqrt{\frac{1-\cos x}2}\qquad\cos\tfrac x2=\pm\sqrt{\frac{1+\cos x}2}
sym: $\pm$: chosen from the quadrant of $\frac x2$
when: Always, with the correct sign.
why: Solve $\cos2u=1-2\sin^2u$ for $\sin u$ with $u=\frac x2$.
ex: $\sin\frac\pi8=\sqrt{\frac{1-\sqrt2/2}2}$.
rel: double-angle, power-reduction
@ inverse-trig-def | Inverse trigonometric functions | Pre-calculus
tex: y=\arcsin x\iff\sin y=x,\ -\tfrac\pi2\le y\le\tfrac\pi2
sym: $\arcsin,\arccos,\arctan$: ranges $[-\frac\pi2,\frac\pi2]$, $[0,\pi]$, $(-\frac\pi2,\frac\pi2)$
when: $-1\le x\le1$ for arcsine and arccosine. Any real $x$ for arctangent.
why: Sine repeats, so we agree on one interval in which each value occurs once.
ex: $\arccos\left(-\frac12\right)=\frac{2\pi}3$.
rel: inverse-trig-derivs, inverse-function
@ arithmetic-sum | Arithmetic sequences and sums | Pre-calculus
tex: a_n=a_1+(n-1)d\qquad\sum_{k=1}^na_k=\frac{n(a_1+a_n)}2
sym: $a_1$: first term; $d$: common difference; $n$: number of terms
when: The difference between neighbouring terms is constant.
why: Pair the first term with the last, the second with the second last. Every pair has the same sum.
ex: $1+2+\dots+100=\frac{100\cdot101}2=5050$.
rel: geometric-sum, sigma-rules
@ geometric-sum | Finite geometric sum | Pre-calculus
tex: \sum_{k=0}^{n-1}ar^k=a\,\frac{1-r^n}{1-r}
sym: $a$: first term; $r$: ratio; $n$: number of terms
when: $r\ne1$. For $r=1$ the sum is $na$.
why: Multiply the sum by $r$ and subtract. All the middle terms cancel.
ex: $\sum_{k=0}^53\cdot2^k=3\cdot\frac{1-64}{1-2}=189$.
rel: geometric-series, arithmetic-sum
@ sigma-rules | Summation rules | Pre-calculus
tex: \sum_{k=1}^nk=\frac{n(n+1)}2\qquad\sum_{k=1}^nk^2=\frac{n(n+1)(2n+1)}6
sym: $k$: index; $n$: last value
when: The index starts at 1. Sums split over $+$ and constants come out, but sums do **not** split over products.
why: These closed forms turn Riemann sums into limits we can compute.
ex: $\sum_{k=1}^{50}(2k+1)=2550+50=2600$.
rel: riemann-sum, arithmetic-sum
@ parametric-def | Parametric curve | Parametric equations
tex: x=f(t),\quad y=g(t),\quad a\le t\le b
sym: $t$: parameter, often time; $(x,y)$: position at that time
when: $f$ and $g$ are defined on the interval.
why: It describes a moving point, so curves may loop, stop or cross themselves.
ex: $x=3\cos t,\ y=2\sin t$ is the ellipse $\frac{x^2}9+\frac{y^2}4=1$.
rel: param-slope, param-length

@ limit-def | Precise definition of a limit | Limits
tex: \lim_{x\to a}f(x)=L\iff\forall\varepsilon>0\ \exists\delta>0:\ 0<|x-a|<\delta\Rightarrow|f(x)-L|<\varepsilon
sym: $\varepsilon$: the tolerance you choose around $L$; $\delta$: my answering distance around $a$
when: $f$ must be defined near $a$, but not necessarily at $a$.
why: However small a tolerance you name, all $x$ close enough to $a$ keep $f(x)$ within it.
ex: For $\lim_{x\to2}(3x+1)=7$ choose $\delta=\frac\varepsilon3$.
rel: one-sided, limit-laws
@ one-sided | One-sided limits | Limits
tex: \lim_{x\to a}f(x)=L\iff\lim_{x\to a^-}f(x)=\lim_{x\to a^+}f(x)=L
sym: $a^-$: from the left; $a^+$: from the right
when: $f$ is defined on both sides near $a$.
why: There are only two ways to approach a point on a line. Both must agree.
ex: $\frac{|x|}x$ has one-sided limits $-1$ and $1$ at 0, so no limit.
rel: limit-def, continuity-def
@ limit-laws | Limit laws | Limits
tex: \lim(f\pm g)=\lim f\pm\lim g\quad\lim fg=\lim f\cdot\lim g\quad\lim\frac fg=\frac{\lim f}{\lim g}
sym: $f,g$: functions, with $x\to a$
when: Both limits exist as finite numbers. For quotients the limit of $g$ must not be 0.
why: If two quantities are close to their targets, so are their sum, product and quotient.
ex: $\lim_{x\to2}\frac{x^2+3}{x+5}=\frac77=1$.
rel: limit-def, lhopital
@ limit-infinity | Limits at infinity | Limits
tex: \lim_{x\to\pm\infty}\frac1{x^p}=0
sym: $p$: a positive number
when: $p>0$ (and $x^p$ defined). For rational functions, divide by the highest power in the denominator.
why: One divided by something enormous is almost nothing.
ex: $\lim_{x\to\infty}\frac{4x^2-7}{2x^2+3x}=2$.
rel: asymptotes-rational, p-integral
@ squeeze | Squeeze theorem | Limits
tex: g\le f\le h,\ \lim g=\lim h=L\ \Rightarrow\ \lim f=L
sym: $g,h$: bounds; $f$: the trapped function
when: The inequality holds near $a$ (except possibly at $a$), and both outer limits exist and are **equal**.
why: Something caught between two things that meet must go to the same place.
ex: $-x^2\le x^2\cos\frac1x\le x^2$ gives the limit 0 at 0.
rel: sinx-over-x, sequence-limit
@ sinx-over-x | Special trigonometric limits | Limits
tex: \lim_{x\to0}\frac{\sin x}x=1\qquad\lim_{x\to0}\frac{1-\cos x}{x^2}=\frac12
sym: $x$: angle in **radians**
when: The angle and the denominator must match and tend to 0.
why: A tiny arc and its height above the axis are almost equal in length.
ex: $\lim_{x\to0}\frac{\sin5x}x=5$.
rel: squeeze, trig-derivs
@ continuity-def | Continuity at a point | Limits
tex: \lim_{x\to a}f(x)=f(a)
sym: $a$: the point; $f(a)$: the actual value
when: This contains three demands: $f(a)$ exists, the limit exists, and they are equal.
why: The value you are heading for is the value you find.
ex: $f(x)=\frac{x^2-4}{x-2}$ becomes continuous at 2 if we set $f(2)=4$.
rel: discontinuity-types, ivt, diff-implies-cont
@ discontinuity-types | Types of discontinuity | Limits
tex: \begin{array}{l}\text{removable: limit exists, }\ne f(a)\\ \text{jump: }\lim_{a^-}\ne\lim_{a^+}\text{ (finite)}\\ \text{infinite: a one-sided limit is }\pm\infty\end{array}
sym: $a$: the point where $f$ is not continuous
when: Find both one-sided limits first. Some functions, like $\sin\frac1x$, oscillate and fit none of these.
why: Only a removable break can be repaired by changing a single value.
ex: $\frac{x-1}{x^2-1}$: removable at 1, infinite at $-1$.
rel: continuity-def, one-sided
@ ivt | Intermediate Value Theorem | Limits
tex: f\text{ continuous on }[a,b],\ N\text{ between }f(a),f(b)\ \Rightarrow\ f(c)=N\text{ for some }c\in[a,b]
sym: $N$: the target value; $c$: a point where it is reached
when: $f$ must be continuous on the whole **closed** interval.
why: An unbroken curve cannot get from one height to another without passing every height between.
ex: $x^3+x-1$ is $-1$ at 0 and $1$ at 1, so it has a zero in $(0,1)$.
rel: evt, continuity-def
@ evt | Extreme Value Theorem | Limits
tex: f\text{ continuous on }[a,b]\ \Rightarrow\ f\text{ attains a maximum and a minimum on }[a,b]
sym: $[a,b]$: a closed, bounded interval
when: Both conditions are needed: continuous, and closed and bounded.
why: A finite unbroken path that includes its ends has a highest and a lowest point.
ex: $f(x)=x$ on the open interval $(0,1)$ has no maximum. The theorem does not apply.
rel: closed-interval-method, ivt
@ lhopital | L'Hôpital's rule | Limits
tex: \lim_{x\to a}\frac{f(x)}{g(x)}=\lim_{x\to a}\frac{f'(x)}{g'(x)}
sym: $f,g$: functions that both tend to 0, or both to $\pm\infty$; $a$: a number or $\pm\infty$
when: The form is $\frac00$ or $\frac{\pm\infty}{\pm\infty}$, both are differentiable near $a$, $g'\neq0$ near $a$, and the right-hand limit exists (or is $\pm\infty$). Check the form before **every** use.
why: Near the point each function looks like its tangent line, so the ratio of values becomes the ratio of slopes.
ex: $\lim_{x\to0}\frac{e^{3x}-1}x=\lim_{x\to0}\frac{3e^{3x}}1=3$.
rel: limit-laws, taylor-series-def

@ average-rate | Average rate of change | Derivatives
tex: \frac{f(b)-f(a)}{b-a}
sym: $[a,b]$: the interval
when: $a\ne b$.
why: It is the slope of the secant line through the two points on the graph.
ex: $x^2$ on $[1,4]$: $\frac{16-1}3=5$.
rel: derivative-def, mvt, slope
@ derivative-def | Definition of the derivative | Derivatives
tex: f'(x)=\lim_{h\to0}\frac{f(x+h)-f(x)}h
sym: $h$: a small step; $f'(x)$: slope of the tangent, or instantaneous rate
when: The limit must exist (the same from both sides).
why: Secant slopes approach the tangent slope as the second point slides in.
ex: For $x^2$: $\frac{2xh+h^2}h=2x+h\to2x$.
rel: average-rate, tangent-line, power-rule
@ tangent-line | Tangent line | Derivatives
tex: y=f(a)+f'(a)(x-a)
sym: $a$: point of contact; $f'(a)$: slope there
when: $f$ is differentiable at $a$.
why: The line through the point with the same slope as the curve.
ex: $y=x^2$ at 3: $y=9+6(x-3)$.
rel: linearization, point-slope
@ diff-implies-cont | Differentiable implies continuous | Derivatives
tex: f'(a)\text{ exists}\ \Rightarrow\ f\text{ is continuous at }a
sym: $a$: a point in the domain
when: The converse is **false**: $|x|$ is continuous but not differentiable at 0.
why: $f(x)-f(a)=\frac{f(x)-f(a)}{x-a}(x-a)\to f'(a)\cdot0=0$.
ex: A corner, cusp, vertical tangent or break destroys differentiability.
rel: continuity-def, derivative-def
@ power-rule | Power rule | Derivatives
tex: \frac d{dx}x^n=nx^{n-1}
sym: $n$: any constant real exponent
when: The **exponent** is constant. Rewrite roots and reciprocals as powers first.
why: In $(x+h)^n$ only the term $nx^{n-1}h$ survives division by $h$ and the limit.
ex: $\frac d{dx}\sqrt x=\frac12x^{-1/2}$.
rel: linearity-deriv, chain-rule, antideriv-power
@ linearity-deriv | Sum and constant multiple rules | Derivatives
tex: (af+bg)'=af'+bg'\qquad(c)'=0
sym: $a,b,c$: constants; $f,g$: differentiable functions
when: Always for sums. **Not** for products.
why: Rates of separate contributions add up.
ex: $(4x^3-5x+9)'=12x^2-5$.
rel: power-rule, product-rule
@ product-rule | Product rule | Derivatives
tex: (fg)'=f'g+fg'
sym: $f,g$: differentiable functions of $x$
when: Two changing factors. If one is constant, use the constant multiple rule.
why: A rectangle with growing sides gains a strip along each side.
ex: $(x^2e^x)'=2xe^x+x^2e^x$.
rel: quotient-rule, by-parts
@ quotient-rule | Quotient rule | Derivatives
tex: \left(\frac fg\right)'=\frac{f'g-fg'}{g^2}
sym: $f$: top; $g$: bottom
when: $g(x)\ne0$. The order in the numerator matters.
why: It is the product rule applied to $f=\frac fg\cdot g$, solved for the unknown derivative.
ex: $\left(\frac x{x^2+1}\right)'=\frac{1-x^2}{(x^2+1)^2}$.
rel: product-rule, chain-rule
@ chain-rule | Chain rule | Derivatives
tex: \frac d{dx}f(g(x))=f'(g(x))\,g'(x)\qquad\frac{dy}{dx}=\frac{dy}{du}\cdot\frac{du}{dx}
sym: $g$: inside function $u$; $f$: outside function
when: One function sits inside another, and both are differentiable.
why: Rates along a chain multiply, like linked gears.
ex: $\big((3x+1)^5\big)'=5(3x+1)^4\cdot3$.
rel: composition, u-sub, chain-rule-multi
@ exp-deriv | Derivatives of exponentials | Derivatives
tex: \frac d{dx}e^x=e^x\qquad\frac d{dx}b^x=b^x\ln b
sym: $b$: a positive constant base
when: The **base** is constant. With an inside function multiply by its derivative.
why: The slope of an exponential is proportional to its height, and for base $e$ the factor is exactly 1.
ex: $(e^{-3x})'=-3e^{-3x}$.
rel: ln-deriv, e-limit, chain-rule
@ ln-deriv | Derivatives of logarithms | Derivatives
tex: \frac d{dx}\ln|x|=\frac1x\qquad\frac d{dx}\ln|u|=\frac{u'}u
sym: $u$: a differentiable function that is not 0
when: $x\ne0$ (or $x>0$ without the absolute value). For base $b$ divide by $\ln b$.
why: $\ln$ is the mirror image of $e^x$, so its slope is the reciprocal of the height.
ex: $\big(\ln(x^2+1)\big)'=\frac{2x}{x^2+1}$.
rel: exp-deriv, log-diff
@ trig-derivs | Derivatives of trigonometric functions | Derivatives
tex: \begin{array}{lll}(\sin x)'=\cos x&(\tan x)'=\sec^2x&(\sec x)'=\sec x\tan x\\(\cos x)'=-\sin x&(\cot x)'=-\csc^2x&(\csc x)'=-\csc x\cot x\end{array}
sym: $x$: angle in **radians**
when: Wherever the function is defined. The "co" functions have the minus signs.
why: A point on the unit circle moves at right angles to its radius: the velocity of $(\cos x,\sin x)$ is $(-\sin x,\cos x)$.
ex: $(\cos4x)'=-4\sin4x$.
rel: sinx-over-x, inverse-trig-derivs
@ inverse-trig-derivs | Derivatives of inverse trigonometric functions | Derivatives
tex: (\arcsin x)'=\frac1{\sqrt{1-x^2}}\quad(\arccos x)'=-\frac1{\sqrt{1-x^2}}\quad(\arctan x)'=\frac1{1+x^2}
sym: $x$: a real number, with $|x|<1$ for the first two
when: With an inside function multiply by its derivative.
why: Differentiate $\tan y=x$ implicitly and use $\sec^2y=1+x^2$.
ex: $(\arctan3x)'=\frac3{1+9x^2}$.
rel: inverse-deriv, antideriv-table
@ higher-derivative | Higher derivatives | Derivatives
tex: f''=(f')',\quad f^{(n)}=\big(f^{(n-1)}\big)',\quad\frac{d^ny}{dx^n}
sym: $n$: order; $f^{(n)}$: $n$th derivative, not a power
when: Each derivative must itself be differentiable.
why: The second derivative tells how the slope changes. For position it is acceleration.
ex: $(xe^x)''=(2+x)e^x$.
rel: motion-derivs, concavity-test
@ implicit-rule | Implicit differentiation | Derivatives
tex: \frac d{dx}\big[g(y)\big]=g'(y)\,\frac{dy}{dx}
sym: $y$: an unknown function of $x$ hidden in an equation
when: The equation defines $y$ as a differentiable function near the point.
why: Every $y$ is an inside function, so the chain rule adds a factor $\frac{dy}{dx}$.
ex: $x^2+y^2=25$ gives $2x+2yy'=0$, so $y'=-\frac xy$.
rel: chain-rule, implicit-multi
@ log-diff | Logarithmic differentiation | Derivatives
tex: y'=y\cdot\frac d{dx}\ln|y|
sym: $y$: a function that is not 0
when: Useful for products of many factors and for variable bases with variable exponents, as in $x^x$ ($x>0$).
why: Logarithms turn products into sums and powers into products.
ex: $y=x^x$: $\ln y=x\ln x$, so $y'=x^x(\ln x+1)$.
rel: log-laws, ln-deriv
@ inverse-deriv | Derivative of an inverse function | Derivatives
tex: (f^{-1})'(b)=\frac1{f'\big(f^{-1}(b)\big)}
sym: $b$: an output of $f$; $f^{-1}(b)$: the matching input
when: $f$ is one-to-one and differentiable, and $f'$ is not 0 at the matching point.
why: Reflecting in $y=x$ swaps rise and run.
ex: $f(x)=x^3+x+1$: $f(1)=3$ and $f'(1)=4$, so $(f^{-1})'(3)=\frac14$.
rel: inverse-function, inverse-trig-derivs
@ param-slope | Slope of a parametric curve | Parametric equations
tex: \frac{dy}{dx}=\frac{dy/dt}{dx/dt}
sym: $t$: parameter
when: $\frac{dx}{dt}\neq0$.
why: In one instant the point moves $\frac{dy}{dt}$ up and $\frac{dx}{dt}$ across. Slope is up over across.
ex: $x=t^2,\ y=t^3$: $\frac{3t^2}{2t}=\frac{3t}2$.
rel: param-second, polar-slope
@ linearization | Linear approximation | Derivatives
tex: f(x)\approx L(x)=f(a)+f'(a)(x-a)
sym: $a$: a nearby point where everything is easy to compute
when: $x$ close to $a$ and $f$ differentiable there.
why: Up close a smooth curve and its tangent line are almost the same.
ex: $\sqrt{4.1}\approx2+\frac14(0.1)=2.025$.
rel: tangent-line, differential, taylor-series-def
@ differential | Differentials | Derivatives
tex: dy=f'(x)\,dx\approx\Delta y
sym: $dx$: change in the input; $dy$: change along the tangent; $\Delta y$: true change
when: $dx$ small.
why: Multiply the rate by the size of the step.
ex: Cube with $s=10\pm0.1$: $dV=3s^2ds=30$.
rel: linearization, total-differential
@ newtons-method | Newton's method | Derivatives
tex: x_{n+1}=x_n-\frac{f(x_n)}{f'(x_n)}
sym: $x_n$: current guess for a root of $f$
when: $f'(x_n)\ne0$. A poor first guess may diverge or find another root.
why: Ride the tangent line down to the axis and start again from there.
ex: $x^2-2$ from 2: $1.5$, then $1.41667$.
rel: linearization

@ monotonicity | Increasing and decreasing | Applications
tex: f'>0\Rightarrow f\text{ increasing}\qquad f'<0\Rightarrow f\text{ decreasing}
sym: $f'$: derivative on an interval
when: The sign must hold on the whole interval.
why: It follows from the Mean Value Theorem: the change of $f$ has the sign of $f'$.
ex: $x^2-6x$ is increasing for $x>3$.
rel: first-derivative-test, mvt
@ first-derivative-test | First derivative test | Applications
tex: f':\ +\to-\ \Rightarrow\text{ local max}\qquad-\to+\ \Rightarrow\text{ local min}
sym: The signs are those of $f'$ just left and right of a critical point $c$
when: $f$ is continuous at $c$. No sign change means no extremum.
why: Uphill then downhill makes a peak.
ex: $x^4-4x^3$: no change at 0, minimum at 3.
rel: second-derivative-test, closed-interval-method
@ closed-interval-method | Closed interval method | Applications
tex: \max_{[a,b]}f=\max\{f(a),\,f(b),\,f(c_1),\,f(c_2),\dots\}
sym: $c_i$: critical points in $(a,b)$, where $f'=0$ or $f'$ does not exist
when: $f$ is continuous on a closed, bounded interval.
why: The Extreme Value Theorem guarantees an extremum. It can only be at a critical point or at an end.
ex: $x^3-3x+1$ on $[0,3]$: compare $1,-1,19$.
rel: evt, first-derivative-test
@ concavity-test | Concavity | Applications
tex: f''>0\Rightarrow\text{concave up}\qquad f''<0\Rightarrow\text{concave down}
sym: $f''$: second derivative on an interval
when: An inflection point needs a **change** of concavity. $f''=0$ alone is not enough.
why: $f''>0$ means the slopes are increasing, so the curve bends upwards.
ex: $x^3-3x^2$ has an inflection point at $x=1$.
rel: second-derivative-test, higher-derivative
@ second-derivative-test | Second derivative test | Applications
tex: f'(c)=0:\quad f''(c)>0\Rightarrow\min\qquad f''(c)<0\Rightarrow\max
sym: $c$: a critical point with a horizontal tangent
when: $f''$ is continuous near $c$. If $f''(c)=0$ there is **no conclusion**.
why: Level ground on an upward bend is a valley floor.
ex: $x^3-12x$: minimum at 2, maximum at $-2$.
rel: first-derivative-test, second-partials-test
@ rolle | Rolle's theorem | Applications
tex: f(a)=f(b)\ \Rightarrow\ f'(c)=0\text{ for some }c\in(a,b)
sym: $c$: a point with a horizontal tangent
when: $f$ is continuous on $[a,b]$ and differentiable on $(a,b)$.
why: A smooth path that returns to its starting height is level somewhere.
ex: $x^3-x$ on $[0,1]$: $c=\frac1{\sqrt3}$.
rel: mvt, evt
@ mvt | Mean Value Theorem | Applications
tex: f'(c)=\frac{f(b)-f(a)}{b-a}\quad\text{for some }c\in(a,b)
sym: $c$: a point where the tangent is parallel to the secant
when: $f$ is continuous on $[a,b]$ and differentiable on $(a,b)$.
why: At some moment your speedometer shows exactly your average speed.
ex: $x^2$ on $[1,5]$: $2c=6$, so $c=3$.
rel: rolle, average-rate, average-value
@ motion-derivs | Motion on a line | Applications
tex: v=s'(t)\qquad a=v'(t)=s''(t)\qquad\text{speed}=|v|
sym: $s$: position; $v$: velocity; $a$: acceleration
when: Speeding up when $v$ and $a$ have the **same** sign, slowing down when they differ.
why: Velocity is the rate of change of position, acceleration that of velocity.
ex: $s=t^3-6t^2+9t$ is at rest at $t=1$ and $t=3$.
rel: higher-derivative, distance-integral, motion-vectors
@ antideriv-power | Power rule for integrals | Integration
tex: \int x^n\,dx=\frac{x^{n+1}}{n+1}+C\ (n\ne-1)\qquad\int\frac{dx}x=\ln|x|+C
sym: $C$: constant of integration
when: $n\neq-1$ for the first. The logarithm covers the missing case.
why: Differentiate the right side to check.
ex: $\int\sqrt x\,dx=\frac23x^{3/2}+C$.
rel: power-rule, antideriv-table
@ antideriv-table | Basic antiderivatives | Integration
tex: \begin{array}{ll}\int e^xdx=e^x+C&\int\cos x\,dx=\sin x+C\\\int\sin x\,dx=-\cos x+C&\int\sec^2x\,dx=\tan x+C\\\int\frac{dx}{1+x^2}=\arctan x+C&\int\frac{dx}{\sqrt{1-x^2}}=\arcsin x+C\end{array}
sym: $C$: any constant
when: On an interval where the integrand is continuous.
why: Each line is a derivative rule read backwards.
ex: $\int(3e^x-\sin x)\,dx=3e^x+\cos x+C$.
rel: antideriv-power, trig-derivs, u-sub
@ riemann-sum | Riemann sum | Integration
tex: \sum_{i=1}^nf(x_i^*)\,\Delta x,\qquad\Delta x=\frac{b-a}n
sym: $n$: number of pieces; $x_i^*$: a sample point in the $i$th piece
when: Any function on $[a,b]$. The usual choices are left, right or midpoint.
why: Add up thin rectangles.
ex: $\int_0^4x^2$ with 4 right endpoints: $1+4+9+16=30$.
rel: definite-integral, trapezoid-rule, simpson
@ definite-integral | Definite integral | Integration
tex: \int_a^bf(x)\,dx=\lim_{n\to\infty}\sum_{i=1}^nf(x_i^*)\,\Delta x
sym: $a,b$: limits; $f$: integrand
when: The limit exists and does not depend on the sample points. Continuous functions always qualify.
why: It is signed area, and more generally the total of many small contributions.
ex: $\int_0^1x^2\,dx=\frac13$.
rel: ftc2, riemann-sum, double-integral
@ trapezoid-rule | Trapezoidal rule | Integration
tex: T_n=\frac{\Delta x}2\big[f(x_0)+2f(x_1)+\dots+2f(x_{n-1})+f(x_n)\big]
sym: $x_i=a+i\,\Delta x$: division points
when: Any continuous function, or a table of equally spaced data. Too large if $f$ is concave up.
why: Slanted tops fit a curve better than flat ones. It is the average of the left and right sums.
ex: $\int_0^4x^2$ with $n=2$: $\frac22[0+8+16]=24$.
rel: simpson, numerical-error
@ integral-properties | Properties of the definite integral | Integration
tex: \int_b^af=-\int_a^bf\qquad\int_a^bf+\int_b^cf=\int_a^cf\qquad\int_{-a}^a(\text{odd})=0
sym: $a,b,c$: any numbers in an interval where $f$ is integrable
when: The last one needs an odd function and a symmetric interval.
why: Areas of neighbouring regions add. Going backwards counts negatively.
ex: $\int_{-2}^2x^3\cos x\,dx=0$.
rel: definite-integral, even-odd
@ ftc1 | Fundamental Theorem, Part 1 | Integration
tex: \frac d{dx}\int_a^xf(t)\,dt=f(x)
sym: $t$: dummy variable; $x$: the moving upper limit
when: $f$ is continuous. For an upper limit $u(x)$ multiply by $u'(x)$.
why: Accumulated area grows at a rate equal to the height of the curve.
ex: $\frac d{dx}\int_0^{x^2}\cos t\,dt=2x\cos(x^2)$.
rel: ftc2, chain-rule
@ ftc2 | Fundamental Theorem, Part 2 | Integration
tex: \int_a^bf(x)\,dx=F(b)-F(a),\qquad F'=f
sym: $F$: any antiderivative of $f$
when: $f$ is continuous on **all** of $[a,b]$.
why: The total change of $F$ is the sum of its small changes. This is the first of five theorems of the same form.
ex: $\int_1^3(x^2+2)\,dx=15-\frac73=\frac{38}3$.
rel: ftc1, net-change, ftli, greens-circulation
@ net-change | Net change theorem | Integration
tex: \int_a^bF'(t)\,dt=F(b)-F(a)
sym: $F'$: a rate; $F(b)-F(a)$: the total change
when: $F'$ is continuous on $[a,b]$.
why: Integrating a rate of change gives the change.
ex: Inflow $40-2t$ L/min for 10 min: $300$ L.
rel: ftc2, distance-integral
@ u-sub | Substitution rule | Integration
tex: \int f(g(x))\,g'(x)\,dx=\int f(u)\,du\qquad\int_a^bf(g(x))g'(x)\,dx=\int_{g(a)}^{g(b)}f(u)\,du
sym: $u=g(x)$: the inside function; $du=g'(x)\,dx$
when: $g'$ is continuous and $f$ is continuous on the range of $g$. A missing constant can be repaired, a missing variable factor cannot.
why: It is the chain rule in reverse.
ex: $\int2x(x^2+1)^4dx=\frac{(x^2+1)^5}5+C$.
rel: chain-rule, by-parts
@ area-between | Area between curves | Applications
tex: A=\int_a^b\big[f(x)-g(x)\big]\,dx
sym: $f$: upper curve; $g$: lower curve
when: $f\ge g$ on $[a,b]$. Otherwise split the interval at the crossings.
why: Each thin strip has height top minus bottom.
ex: $y=x+2$ and $y=x^2$: $\int_{-1}^2(x+2-x^2)\,dx=\frac92$.
rel: definite-integral, polar-area
@ average-value | Average value of a function | Applications
tex: f_{\text{avg}}=\frac1{b-a}\int_a^bf(x)\,dx
sym: $[a,b]$: the interval
when: $f$ is integrable. If $f$ is continuous, the average is actually reached somewhere.
why: Level out the area under the curve and read the height.
ex: $\sin x$ on $[0,\pi]$: $\frac2\pi$.
rel: definite-integral, average-2d
@ distance-integral | Displacement and distance | Applications
tex: \text{displacement}=\int_a^bv\,dt\qquad\text{distance}=\int_a^b|v|\,dt
sym: $v(t)$: velocity
when: For distance, split where $v=0$.
why: Going back cancels displacement but adds to distance.
ex: $v=t^2-4$ on $[0,3]$: displacement $-3$, distance $\frac{23}3$.
rel: net-change, motion-derivs
@ separable | Separable differential equations | Applications
tex: \frac{dy}{dx}=g(x)h(y)\ \Rightarrow\ \int\frac{dy}{h(y)}=\int g(x)\,dx
sym: $g$: depends on $x$ only; $h$: depends on $y$ only
when: The right side factors, and $h(y)\ne0$. Zeros of $h$ give constant solutions.
why: It is substitution in disguise. Add the constant when you integrate, not at the end.
ex: $y'=xy,\ y(0)=4$: $y=4e^{x^2/2}$.
rel: growth-decay, u-sub

@ by-parts | Integration by parts | Integration
tex: \int u\,dv=uv-\int v\,du
sym: $u$: the part you differentiate; $dv$: the part you integrate
when: Products of unlike functions. Choose $u$ in the order log, inverse trig, algebraic, trig, exponential.
why: It is the product rule, integrated.
ex: $\int xe^xdx=xe^x-e^x+C$.
rel: product-rule, u-sub
@ power-reduction | Power-reducing identities | Integration
tex: \sin^2x=\frac{1-\cos2x}2\qquad\cos^2x=\frac{1+\cos2x}2
sym: $x$: any angle
when: Even powers of sine and cosine in an integral.
why: Solve the double-angle formulas for the squares.
ex: $\int\cos^2x\,dx=\frac x2+\frac{\sin2x}4+C$.
rel: double-angle, pythagorean-id
@ sec-integral | Integrals of tangent and secant | Integration
tex: \int\tan x\,dx=\ln|\sec x|+C\qquad\int\sec x\,dx=\ln|\sec x+\tan x|+C
sym: $C$: constant
when: On intervals where $\cos x\ne0$.
why: For secant, multiply by $\frac{\sec x+\tan x}{\sec x+\tan x}$. The top becomes the derivative of the bottom.
ex: $\int_0^{\pi/4}\tan x\,dx=\ln\sqrt2$.
rel: trig-derivs, trig-sub-table
@ trig-sub-table | Trigonometric substitutions | Integration
tex: \begin{array}{ll}\sqrt{a^2-x^2}:&x=a\sin\theta\\\sqrt{a^2+x^2}:&x=a\tan\theta\\\sqrt{x^2-a^2}:&x=a\sec\theta\end{array}
sym: $a>0$: a constant; $\theta$: the new variable, an angle in a right triangle
when: A root of a sum or difference of squares, after you have checked that a simple substitution fails.
why: Each choice turns the inside of the root into a perfect square.
ex: $\int\frac{dx}{\sqrt{9-x^2}}=\arcsin\frac x3+C$.
rel: pythagorean-id, sohcahtoa
@ partial-fractions | Partial fractions | Integration
tex: \frac{P(x)}{(x-r)^2(x^2+c)}=\frac A{x-r}+\frac B{(x-r)^2}+\frac{Cx+D}{x^2+c}
sym: $P$: numerator; $A,B,C,D$: constants to find; $c>0$
when: The degree of the top is less than that of the bottom (divide first if not), and the bottom is factored.
why: It undoes the adding of fractions.
ex: $\frac2{x^2-1}=\frac1{x-1}-\frac1{x+1}$.
rel: antideriv-power, telescoping
@ improper-def | Improper integrals | Integration
tex: \int_a^\infty f(x)\,dx=\lim_{b\to\infty}\int_a^bf(x)\,dx
sym: $b$: a finite stopping point that is pushed out
when: An infinite interval or an unbounded integrand. Split if there is more than one trouble spot.
why: Compute a finite piece first, then see whether the total settles.
ex: $\int_0^\infty e^{-2x}dx=\frac12$.
rel: p-integral, comparison-integral, integral-test
@ p-integral | p-integrals | Integration
tex: \int_1^\infty\frac{dx}{x^p}=\frac1{p-1}\ (p>1)\qquad\int_0^1\frac{dx}{x^p}=\frac1{1-p}\ (p<1)
sym: $p$: exponent
when: Outside these ranges the integral diverges. For $p=1$ both diverge.
why: The tail must thin out fast enough. Near 0 the spike must be narrow enough.
ex: $\int_1^\infty\frac{dx}{x^3}=\frac12$.
rel: improper-def, p-series
@ comparison-integral | Comparison for improper integrals | Integration
tex: 0\le g\le f:\quad\int_a^\infty f<\infty\Rightarrow\int_a^\infty g<\infty\qquad\int_a^\infty g=\infty\Rightarrow\int_a^\infty f=\infty
sym: $f$: the larger function; $g$: the smaller one
when: Both are nonnegative and continuous for $x\ge a$.
why: Something smaller than a finite area is finite.
ex: $\frac1{x^2+\sqrt x}\le\frac1{x^2}$, so its integral from 1 converges.
rel: direct-comparison, p-integral
@ simpson | Simpson's rule | Integration
tex: S_n=\frac{\Delta x}3\big[f(x_0)+4f(x_1)+2f(x_2)+\dots+4f(x_{n-1})+f(x_n)\big]
sym: $n$: an **even** number of pieces; weights $1,4,2,\dots,4,1$
when: Equally spaced points. Exact for polynomials up to degree 3.
why: It fits a parabola through each group of three points.
ex: $\int_0^2x^3dx=\frac13[0+4+8]=4$.
rel: trapezoid-rule, numerical-error
@ numerical-error | Error bounds for numerical integration | Integration
tex: |E_T|\le\frac{K(b-a)^3}{12n^2}\quad|E_M|\le\frac{K(b-a)^3}{24n^2}\quad|E_S|\le\frac{K_4(b-a)^5}{180n^4}
sym: $K$: bound for $|f''|$; $K_4$: bound for $|f^{(4)}|$ on $[a,b]$
when: The derivatives exist and are bounded on the whole interval.
why: The error depends on how strongly the curve bends within each strip.
ex: Doubling $n$ divides Simpson's bound by 16.
rel: simpson, trapezoid-rule
@ volume-slices | Volume by slicing | Applications
tex: V=\int_a^bA(x)\,dx
sym: $A(x)$: area of the cross-section perpendicular to the $x$-axis
when: $A$ is continuous.
why: Stack thin slabs with volume $A(x)\,dx$.
ex: Square slices of side $2-x$ on $[0,2]$: $V=\frac83$.
rel: disk-washer, shell-method, double-integral
@ disk-washer | Disks and washers | Applications
tex: V=\int_a^b\pi\big([f(x)]^2-[g(x)]^2\big)\,dx
sym: $f$: outer radius; $g$: inner radius (0 for disks)
when: Slices are perpendicular to the axis of rotation, and $f\geq g\ge0$ are distances to it.
why: Each slice is a disc with a hole. Subtract areas, not radii.
ex: $y=x$ and $y=x^2$ about the $x$-axis: $\frac{2\pi}{15}$.
rel: shell-method, volume-slices
@ shell-method | Cylindrical shells | Applications
tex: V=\int_a^b2\pi x\,\big[f(x)-g(x)\big]\,dx
sym: $x$: radius; $f-g$: height
when: Strips are parallel to the axis, here the $y$-axis, with $a\ge0$. For the axis $x=k$ the radius is $|x-k|$.
why: Unroll a thin tube into a sheet: circumference times height times thickness.
ex: $y=x^2$ on $[0,2]$ about the $y$-axis: $8\pi$.
rel: disk-washer, pappus
@ arc-length | Arc length of a graph | Applications
tex: L=\int_a^b\sqrt{1+[f'(x)]^2}\,dx
sym: $f'$: slope
when: $f'$ is continuous on $[a,b]$.
why: Pythagoras on tiny steps: $ds=\sqrt{dx^2+dy^2}$.
ex: $\frac23x^{3/2}$ on $[0,3]$: $\frac{14}3$.
rel: param-length, surface-area
@ surface-area | Surface area of revolution | Applications
tex: S=\int_a^b2\pi f(x)\sqrt{1+[f'(x)]^2}\,dx
sym: $f(x)\ge0$: radius when rotating about the $x$-axis
when: $f'$ is continuous. About the $y$-axis the radius is $x$.
why: A narrow band has length $2\pi r$ and slanted width $ds$.
ex: A sphere of radius $r$: $4\pi r^2$.
rel: arc-length, surface-area-param
@ work-integral | Work by a variable force | Applications
tex: W=\int_a^bF(x)\,dx
sym: $F(x)$: force along the motion at position $x$
when: Motion along a line. For a spring $F=kx$, with $x$ the stretch from natural length.
why: On a tiny step the force is constant. Add force times distance.
ex: $k=40$ N/m, stretched 0.5 m: $5$ J.
rel: hydrostatic, line-integral-vector
@ hydrostatic | Fluid force on a vertical plate | Applications
tex: F=\int_a^b\rho g\,h\,w(h)\,dh
sym: $\rho g$: weight density (9800 N/m³ for water); $h$: depth; $w(h)$: width at that depth
when: The plate is vertical and the fluid is at rest.
why: Pressure is $\rho gh$ at depth $h$, the same all along a horizontal strip.
ex: A 4 m wide gate from depth 2 to 5 m: $411\,600$ N.
rel: work-integral
@ center-mass | Center of mass of point masses | Applications
tex: \bar x=\frac{\sum m_ix_i}{\sum m_i}
sym: $m_i$: masses; $x_i$: positions
when: Masses on a line. Use the same formula for each coordinate in the plane.
why: It is the average position, weighted by mass, where the turning effects balance.
ex: 2, 3, 5 kg at $-1,2,4$: $\bar x=2.4$.
rel: centroid-region, mass-2d
@ centroid-region | Centroid of a region | Applications
tex: \bar x=\frac1A\int_a^bx(f-g)\,dx\qquad\bar y=\frac1A\int_a^b\tfrac12(f^2-g^2)\,dx
sym: $A$: area; $f,g$: upper and lower curves
when: Uniform density. A line of symmetry always contains the centroid.
why: Average the balance points of thin strips.
ex: Half disc of radius $r$: $\bar y=\frac{4r}{3\pi}$.
rel: center-mass, pappus
@ pappus | Theorem of Pappus | Applications
tex: V=A\cdot2\pi d
sym: $A$: area of the region; $d$: distance from its centroid to the axis
when: The axis lies in the plane of the region and does not cross it.
why: On average the region travels the distance covered by its centroid.
ex: A torus: $\pi r^2\cdot2\pi R$.
rel: centroid-region, shell-method
@ pdf-def | Probability density function | Applications
tex: f\ge0,\quad\int_{-\infty}^\infty f\,dx=1,\quad P(a\le X\le b)=\int_a^bf(x)\,dx
sym: $f$: density; $X$: the random quantity
when: Continuous random quantities. The height of $f$ is not a probability.
why: Probability is area, and the total must be 1.
ex: $f(x)=\frac x8$ on $[0,4]$: $P(X\ge3)=\frac7{16}$.
rel: expected-value, improper-def
@ expected-value | Mean of a distribution | Applications
tex: \mu=\int_{-\infty}^\infty xf(x)\,dx
sym: $f$: probability density
when: The integral converges absolutely.
why: It is the balance point of the region under the density.
ex: The exponential density $\frac1\mu e^{-t/\mu}$ has mean $\mu$.
rel: pdf-def, centroid-region

@ sequence-limit | Limit of a sequence | Infinite series
tex: \lim_{n\to\infty}a_n=L
sym: $a_n$: $n$th term; $L$: limit
when: All terms from some point on stay as close to $L$ as you like. If $a_n=f(n)$ and $f(x)\to L$, then $a_n\to L$.
why: Only the tail matters. The first million terms do not.
ex: $\frac{3n^2-n}{5n^2+2}\to\frac35$.
rel: monotone-convergence, squeeze
@ geometric-seq-limit | Limits of geometric sequences | Infinite series
tex: \lim_{n\to\infty}r^n=\begin{cases}0&|r|<1\\1&r=1\end{cases}
sym: $r$: ratio
when: For every other $r$ the sequence diverges.
why: Repeated multiplication by a number smaller than 1 in size shrinks towards 0.
ex: $\left(-\frac23\right)^n\to0$.
rel: geometric-series, sequence-limit
@ monotone-convergence | Monotone Convergence Theorem | Infinite series
tex: \text{monotonic and bounded}\ \Rightarrow\ \text{convergent}
sym: monotonic: always increasing or always decreasing (from some point on)
when: Both conditions are needed. The bound need not be the limit.
why: If you only climb and there is a ceiling, you must level off.
ex: $a_1=1,\ a_{n+1}=\sqrt{2+a_n}$ converges, to 2.
rel: sequence-limit, series-def
@ series-def | Sum of an infinite series | Infinite series
tex: \sum_{k=1}^\infty a_k=\lim_{n\to\infty}S_n,\qquad S_n=\sum_{k=1}^na_k
sym: $S_n$: $n$th partial sum
when: The series converges if this limit is finite.
why: Stop after $n$ terms, and see where the running total is heading.
ex: $\sum\frac1{2^k}$: $S_n=1-\frac1{2^n}\to1$.
rel: geometric-series, divergence-test, telescoping
@ telescoping | Telescoping series | Infinite series
tex: \sum_{k=1}^n(b_k-b_{k+1})=b_1-b_{n+1}
sym: $b_k$: a sequence
when: The terms can be written as differences, often by partial fractions. The infinite series converges exactly when $b_n$ has a finite limit.
why: Neighbouring terms cancel like the tubes of a folding telescope.
ex: $\sum\frac1{k(k+1)}=1$.
rel: series-def, partial-fractions
@ geometric-series | Geometric series | Infinite series
tex: \sum_{n=0}^\infty ar^n=\frac a{1-r},\quad|r|<1
sym: $a$: first term; $r$: ratio
when: $|r|<1$. Otherwise it diverges (for $a\neq0$).
why: $S_n=a\frac{1-r^n}{1-r}$ and $r^n\to0$.
ex: $\sum5\left(\frac23\right)^n=15$.
rel: geometric-sum, power-series-def
@ harmonic | Harmonic series | Infinite series
tex: \sum_{n=1}^\infty\frac1n=\infty
sym: $n$: index
when: It diverges, although its terms tend to 0. Its partial sums grow like $\ln n$.
why: Grouping terms gives infinitely many blocks, each at least $\frac12$.
ex: It takes 12 367 terms for the sum to pass 10.
rel: p-series, divergence-test
@ divergence-test | Divergence test | Infinite series
tex: \lim_{n\to\infty}a_n\ne0\ \Rightarrow\ \sum a_n\text{ diverges}
sym: $a_n$: terms
when: Also if the limit does not exist. If $a_n\to0$ the test says **nothing**.
why: If the sums settle, the steps between them must shrink to 0.
ex: $\sum\frac n{n+5}$ diverges since the terms tend to 1.
rel: harmonic, series-def
@ integral-test | Integral test | Infinite series
tex: \sum_{n=1}^\infty f(n)\text{ and }\int_1^\infty f(x)\,dx\text{ both converge or both diverge}
sym: $f$: a function with $a_n=f(n)$
when: $f$ is continuous, positive and decreasing for $x\ge1$ (or from some point on).
why: The terms are rectangles just above or below the curve. The sum and the integral are **not** equal.
ex: $\sum_{n=2}^\infty\frac1{n(\ln n)^2}$ converges.
rel: p-series, improper-def
@ p-series | p-series | Infinite series
tex: \sum_{n=1}^\infty\frac1{n^p}\text{ converges}\iff p>1
sym: $p$: a constant exponent
when: Compare with other series whose terms behave like $\frac1{n^p}$.
why: It follows from the integral test and the $p$-integrals.
ex: $\sum\frac1{n^{3/2}}$ converges, $\sum\frac1{\sqrt n}$ diverges.
rel: integral-test, limit-comparison
@ direct-comparison | Direct comparison test | Infinite series
tex: 0\le a_n\le b_n:\quad\sum b_n\text{ conv.}\Rightarrow\sum a_n\text{ conv.}\qquad\sum a_n\text{ div.}\Rightarrow\sum b_n\text{ div.}
sym: $a_n$: smaller terms; $b_n$: larger terms
when: Nonnegative terms, with the inequality from some point on.
why: Less than a finite total is finite.
ex: $\frac1{n^2+3n}\le\frac1{n^2}$, so $\sum\frac1{n^2+3n}$ converges.
rel: limit-comparison, p-series
@ limit-comparison | Limit comparison test | Infinite series
tex: \lim_{n\to\infty}\frac{a_n}{b_n}=c,\ 0<c<\infty\ \Rightarrow\ \text{same behaviour}
sym: $b_n$: a simpler series, built from the dominant terms
when: Positive terms, and $c$ positive and finite.
why: In the long run one series is about $c$ times the other.
ex: $\frac{3n+1}{n^3-n+5}$ behaves like $\frac3{n^2}$ and converges.
rel: direct-comparison, p-series
@ alternating-test | Alternating series test | Infinite series
tex: b_n\downarrow0\ \Rightarrow\ \sum(-1)^{n+1}b_n\text{ converges},\quad|S-S_n|\le b_{n+1}
sym: $b_n>0$: sizes of the terms; $S$: the sum
when: The $b_n$ decrease (from some point on) and tend to 0. The error bound needs them to decrease from the first omitted term on.
why: The partial sums hop back and forth with shrinking hops.
ex: $1-\frac12+\frac13-\dots$ converges (to $\ln2$).
rel: absolute-convergence, taylor-remainder
@ absolute-convergence | Absolute convergence | Infinite series
tex: \sum|a_n|\text{ converges}\ \Rightarrow\ \sum a_n\text{ converges}
sym: conditional: $\sum a_n$ converges but $\sum|a_n|$ does not
when: The converse is false. Only absolutely convergent series may be rearranged freely.
why: If even the sum of all sizes is finite, cancellation can only help.
ex: $\sum\frac{(-1)^n}n$ converges conditionally.
rel: alternating-test, ratio-test
@ ratio-test | Ratio test | Infinite series
tex: L=\lim_{n\to\infty}\left|\frac{a_{n+1}}{a_n}\right|:\quad L<1\text{ converges absolutely},\ L>1\text{ diverges}
sym: $L$: limiting ratio
when: Best with factorials and exponentials. $L=1$ gives no conclusion.
why: Far out the series behaves like a geometric series with ratio $L$.
ex: $\sum\frac{3^n}{n!}$: $\frac3{n+1}\to0$.
rel: root-test, radius-convergence
@ root-test | Root test | Infinite series
tex: L=\lim_{n\to\infty}\sqrt[n]{|a_n|}:\quad L<1\text{ converges absolutely},\ L>1\text{ diverges}
sym: $L$: limit of the $n$th roots
when: Best when the whole term is an $n$th power. $L=1$ gives no conclusion.
why: If $|a_n|\approx L^n$, compare with a geometric series.
ex: $\sum\left(\frac{2n+1}{5n-2}\right)^n$: $L=\frac25$.
rel: ratio-test, geometric-series
@ power-series-def | Power series | Infinite series
tex: \sum_{n=0}^\infty a_n(x-c)^n
sym: $c$: centre; $a_n$: coefficients
when: It converges at least at $x=c$. Elsewhere, find the radius of convergence.
why: A polynomial with infinitely many terms.
ex: $\sum x^n=\frac1{1-x}$ for $|x|<1$.
rel: radius-convergence, taylor-series-def
@ radius-convergence | Radius of convergence | Infinite series
tex: |x-c|<R\Rightarrow\text{converges absolutely}\qquad|x-c|>R\Rightarrow\text{diverges}
sym: $R$: radius, from 0 to $\infty$
when: Find $R$ with the ratio or root test. Test the endpoints $c\pm R$ **separately**.
why: Inside, the powers shrink fast enough. Outside, the terms blow up.
ex: $\sum\frac{(x-2)^n}n$: $R=1$, interval $[1,3)$.
rel: ratio-test, power-series-calc
@ power-series-calc | Calculus with power series | Infinite series
tex: \Big(\sum a_n(x-c)^n\Big)'=\sum na_n(x-c)^{n-1}\qquad\int\sum a_n(x-c)^ndx=C+\sum\frac{a_n(x-c)^{n+1}}{n+1}
sym: $a_n$: coefficients; $c$: centre
when: Inside the interval of convergence, $|x-c|<R$. The radius stays the same, but endpoints may change.
why: Inside its interval a power series behaves like a polynomial.
ex: Integrating $\frac1{1+x}$ gives $\ln(1+x)=x-\frac{x^2}2+\dots$
rel: geometric-series, maclaurin-list
@ taylor-series-def | Taylor series | Infinite series
tex: \sum_{n=0}^\infty\frac{f^{(n)}(c)}{n!}(x-c)^n
sym: $c$: centre (0 for Maclaurin); $f^{(n)}(c)$: $n$th derivative there
when: $f$ has all derivatives at $c$. That the series equals $f$ must be checked with the remainder.
why: It matches the value, slope, bend and every higher derivative at one point.
ex: $\ln x$ at 1: $(x-1)-\frac{(x-1)^2}2+\dots$
rel: maclaurin-list, taylor-remainder, linearization
@ maclaurin-list | Standard Maclaurin series | Infinite series
tex: e^x=\sum\frac{x^n}{n!}\quad\sin x=\sum\frac{(-1)^nx^{2n+1}}{(2n+1)!}\quad\cos x=\sum\frac{(-1)^nx^{2n}}{(2n)!}
sym: All sums start at $n=0$
when: These three hold for **all** $x$. $\frac1{1-x}=\sum x^n$ needs $|x|<1$, and $\ln(1+x)=\sum_{n\ge1}\frac{(-1)^{n+1}x^n}n$ needs $-1<x\le1$.
why: Learn these and build others by substitution, multiplication, differentiation or integration.
ex: $e^{-x^2}=1-x^2+\frac{x^4}2-\dots$
rel: taylor-series-def, power-series-calc
@ taylor-remainder | Taylor's theorem with remainder | Infinite series
tex: |f(x)-T_n(x)|\le\frac M{(n+1)!}|x-c|^{n+1}
sym: $T_n$: Taylor polynomial of degree $n$; $M$: bound for $|f^{(n+1)}|$ between $c$ and $x$
when: $f$ has $n+1$ derivatives between $c$ and $x$.
why: The error looks like the first omitted term, with the derivative taken somewhere in between.
ex: $\sin0.2\approx0.2-\frac{0.2^3}6$ with error below $3\cdot10^{-6}$.
rel: taylor-series-def, mvt

@ param-second | Second derivative of a parametric curve | Parametric equations
tex: \frac{d^2y}{dx^2}=\frac{\frac d{dt}\left(\frac{dy}{dx}\right)}{\frac{dx}{dt}}
sym: $\frac{dy}{dx}$: the slope as a function of $t$
when: $\frac{dx}{dt}\ne0$. It is **not** $\frac{y''(t)}{x''(t)}$.
why: To get the rate of the slope per unit $x$, divide its rate per unit $t$ by $\frac{dx}{dt}$.
ex: $x=t^2,y=t^3$: $\frac{3/2}{2t}=\frac3{4t}$.
rel: param-slope, concavity-test
@ param-length | Arc length of a parametric curve | Parametric equations
tex: L=\int_a^b\sqrt{[x'(t)]^2+[y'(t)]^2}\,dt
sym: The root is the speed
when: $x',y'$ are continuous and the curve is traced once.
why: Distance is speed added up over time.
ex: Cycloid arch, $r=1$: $L=8$.
rel: arc-length, polar-length, arc-length-space
@ param-area | Area with a parametric curve | Parametric equations
tex: A=\int_\alpha^\beta y(t)\,x'(t)\,dt
sym: $\alpha,\beta$: parameter values at the left and right ends
when: $y\ge0$ and $x$ increasing. For closed curves take the absolute value.
why: It is $\int y\,dx$ with $dx=x'(t)\,dt$.
ex: Ellipse: $\pi ab$.
rel: area-between, green-area
@ polar-conversion | Polar and Cartesian coordinates | Polar coordinates
tex: x=r\cos\theta\quad y=r\sin\theta\quad r^2=x^2+y^2\quad\tan\theta=\frac yx
sym: $r$: directed distance from the pole; $\theta$: angle
when: The tangent formula needs $x\ne0$ **and** a check of the quadrant.
why: Right-triangle trigonometry.
ex: $(-2,2)\to\left(2\sqrt2,\frac{3\pi}4\right)$.
rel: polar-curves, cylindrical-conversion
@ polar-curves | Common polar curves | Polar coordinates
tex: \begin{array}{ll}r=a&\text{circle}\\r=a\pm a\cos\theta&\text{cardioid}\\r=a\cos n\theta&\text{rose}\end{array}
sym: $a$: size; $n$: a rose has $n$ petals if $n$ is odd, $2n$ if even
when: Replace cosine by sine to rotate the picture.
why: Watch how $r$ grows and shrinks as you turn.
ex: $r=6\cos\theta$ is a circle of radius 3 centred at $(3,0)$.
rel: polar-conversion, polar-area
@ polar-slope | Slope of a polar curve | Polar coordinates
tex: \frac{dy}{dx}=\frac{r'\sin\theta+r\cos\theta}{r'\cos\theta-r\sin\theta}
sym: $r=f(\theta)$; $r'=\frac{dr}{d\theta}$
when: The denominator is not 0.
why: Treat $x=r\cos\theta,\ y=r\sin\theta$ as parametric equations in $\theta$.
ex: $r=1+\sin\theta$ at $\theta=0$: slope 1.
rel: param-slope, polar-conversion
@ polar-area | Area in polar coordinates | Polar coordinates
tex: A=\int_\alpha^\beta\frac12r^2\,d\theta
sym: $r=f(\theta)$; $\alpha,\beta$: angles
when: The region is swept once. Between two curves use $\frac12(r_{\text{out}}^2-r_{\text{in}}^2)$.
why: A thin slice of a disc has area $\frac12r^2\,d\theta$.
ex: Cardioid $r=1+\cos\theta$: $\frac{3\pi}2$.
rel: double-polar-formula, area-between
@ polar-length | Arc length in polar coordinates | Polar coordinates
tex: L=\int_\alpha^\beta\sqrt{r^2+\left(\frac{dr}{d\theta}\right)^2}\,d\theta
sym: $r=f(\theta)$
when: $\frac{dr}{d\theta}$ is continuous and the curve is traced once.
why: A small step moves $dr$ outward and $r\,d\theta$ around, at right angles.
ex: Cardioid $r=1+\cos\theta$: 8.
rel: param-length, polar-area

@ distance-3d | Distance in space | Vectors
tex: d=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2+(z_2-z_1)^2}
sym: Coordinates of the two points
when: Rectangular coordinates.
why: Pythagoras twice: once on the floor, once going up.
ex: $(1,-2,3)$ to $(4,2,3)$: 5.
rel: distance-2d, sphere
@ sphere | Equation of a sphere | Vectors
tex: (x-a)^2+(y-b)^2+(z-c)^2=r^2
sym: $(a,b,c)$: centre; $r$: radius
when: $r>0$.
why: All points at distance $r$ from the centre.
ex: $x^2+y^2+z^2-2x+6z+1=0$: centre $(1,0,-3)$, radius 3.
rel: distance-3d, quadric-list
@ quadric-list | Quadric surfaces | Vectors
tex: \begin{array}{ll}\frac{x^2}{a^2}+\frac{y^2}{b^2}+\frac{z^2}{c^2}=1&\text{ellipsoid}\\\frac{x^2}{a^2}+\frac{y^2}{b^2}-\frac{z^2}{c^2}=1&\text{hyperboloid, one sheet}\\z=\frac{x^2}{a^2}+\frac{y^2}{b^2}&\text{paraboloid}\\z=\frac{x^2}{a^2}-\frac{y^2}{b^2}&\text{saddle}\end{array}
sym: $a,b,c$: scale factors along the axes
when: Bring the equation to standard form first. Two minus signs give two sheets, and 0 in place of 1 gives a cone.
why: Fix one variable and look at the curve that remains.
ex: $4x^2-y^2+z^2=4$: hyperboloid of one sheet along the $y$-axis.
rel: sphere, level-curve
@ cylindrical-conversion | Cylindrical coordinates | Vectors
tex: x=r\cos\theta\quad y=r\sin\theta\quad z=z\quad r^2=x^2+y^2
sym: $r$: distance from the $z$-axis; $\theta$: angle; $z$: height
when: Problems with an axis of symmetry.
why: Polar coordinates on the floor plus a height.
ex: $(1,\sqrt3,5)\to\left(2,\frac\pi3,5\right)$.
rel: polar-conversion, cylindrical-volume
@ spherical-conversion | Spherical coordinates | Vectors
tex: x=\rho\sin\varphi\cos\theta\quad y=\rho\sin\varphi\sin\theta\quad z=\rho\cos\varphi
sym: $\rho$: distance from the origin; $\varphi$: angle down from the positive $z$-axis, $0$ to $\pi$; $\theta$: angle around
when: Problems with a centre of symmetry. Some books swap $\theta$ and $\varphi$.
why: $\rho\sin\varphi$ is the distance from the axis, then use polar coordinates.
ex: $\rho=2\cos\varphi$ is a sphere of radius 1 centred at $(0,0,1)$.
rel: spherical-volume, cylindrical-conversion
@ vector-magnitude | Vector arithmetic and length | Vectors
tex: |\mathbf v|=\sqrt{v_1^2+v_2^2+v_3^2}\qquad\mathbf u+c\,\mathbf v=\langle u_1+cv_1,\ u_2+cv_2,\ u_3+cv_3\rangle
sym: $v_i$: components; $c$: a number (scalar)
when: Same number of components. In the plane drop the third.
why: Vectors are moves. Do them one after the other, or scale them.
ex: $|\langle2,3,6\rangle|=7$.
rel: unit-vector, dot-product
@ unit-vector | Unit vector | Vectors
tex: \hat{\mathbf v}=\frac{\mathbf v}{|\mathbf v|}
sym: $\hat{\mathbf v}$: direction of $\mathbf v$, with length 1
when: $\mathbf v\neq\mathbf0$.
why: Dividing by the length keeps the direction and makes the length 1.
ex: $\langle0,-3,4\rangle\to\left\langle0,-\frac35,\frac45\right\rangle$.
rel: vector-magnitude, directional-derivative
@ dot-product | Dot product | Vectors
tex: \mathbf u\cdot\mathbf v=u_1v_1+u_2v_2+u_3v_3=|\mathbf u||\mathbf v|\cos\theta
sym: $\theta$: angle between the vectors, $0$ to $\pi$
when: The result is a **number**. It is 0 exactly when the vectors are orthogonal.
why: It measures how far two vectors agree in direction.
ex: $\langle1,2,2\rangle\cdot\langle2,0,0\rangle=2$, so $\cos\theta=\frac13$.
rel: projection, cross-product
@ projection | Projection | Vectors
tex: \operatorname{proj}_{\mathbf v}\mathbf u=\frac{\mathbf u\cdot\mathbf v}{\mathbf v\cdot\mathbf v}\,\mathbf v
sym: $\mathbf u$: the vector being projected; $\mathbf v$: the direction
when: $\mathbf v\ne\mathbf0$.
why: The shadow of $\mathbf u$ on the line of $\mathbf v$. What is left is orthogonal to $\mathbf v$.
ex: $\mathbf u=\langle3,1,2\rangle,\ \mathbf v=\langle1,1,0\rangle$: $\langle2,2,0\rangle$.
rel: dot-product, point-plane-distance
@ cross-product | Cross product | Vectors
tex: \mathbf u\times\mathbf v=\begin{vmatrix}\mathbf i&\mathbf j&\mathbf k\\u_1&u_2&u_3\\v_1&v_2&v_3\end{vmatrix},\qquad|\mathbf u\times\mathbf v|=|\mathbf u||\mathbf v|\sin\theta
sym: $\mathbf i,\mathbf j,\mathbf k$: unit vectors along the axes; $\theta$: angle between
when: Only in three dimensions. Reversing the order changes the sign.
why: It is perpendicular to both, and its length is the area of the parallelogram they span.
ex: $\langle1,2,0\rangle\times\langle0,1,3\rangle=\langle6,-3,1\rangle$.
rel: triple-product, plane-eq, surface-normal
@ triple-product | Scalar triple product | Vectors
tex: V=|\mathbf u\cdot(\mathbf v\times\mathbf w)|=\left|\det\begin{pmatrix}\mathbf u\\\mathbf v\\\mathbf w\end{pmatrix}\right|
sym: $V$: volume of the parallelepiped
when: Three vectors in space. It is 0 exactly when they are coplanar.
why: Base area $|\mathbf v\times\mathbf w|$ times the height of $\mathbf u$ above it.
ex: Rows $\langle1,0,2\rangle,\langle0,3,1\rangle,\langle2,1,0\rangle$: 13.
rel: cross-product, jacobian
@ line-3d | Line in space | Vectors
tex: \mathbf r(t)=\mathbf r_0+t\mathbf v
sym: $\mathbf r_0$: a point on the line; $\mathbf v$: direction; $t$: parameter
when: $\mathbf v\neq\mathbf0$. Use different parameters for different lines.
why: Start at a point and travel any amount in the direction.
ex: Through $(1,2,0)$ and $(3,1,4)$: $(1+2t,\ 2-t,\ 4t)$.
rel: plane-eq, line-distance
@ plane-eq | Plane in space | Vectors
tex: a(x-x_0)+b(y-y_0)+c(z-z_0)=0
sym: $\langle a,b,c\rangle$: normal vector; $(x_0,y_0,z_0)$: a point on the plane
when: The normal is not $\mathbf0$.
why: Every direction inside the plane is perpendicular to the normal.
ex: Through $(1,0,0),(0,2,0),(0,0,3)$: $6x+3y+2z=6$.
rel: cross-product, tangent-plane, point-plane-distance
@ point-plane-distance | Distance from a point to a plane | Vectors
tex: D=\frac{|aq_1+bq_2+cq_3-d|}{\sqrt{a^2+b^2+c^2}}
sym: $ax+by+cz=d$: the plane; $Q(q_1,q_2,q_3)$: the point
when: The plane is written with $d$ on the right.
why: Project a vector from the plane to $Q$ onto the normal.
ex: Origin to $x+2y+2z=9$: 3.
rel: projection, plane-eq
@ line-distance | Distance from a point to a line | Vectors
tex: D=\frac{|\overrightarrow{PQ}\times\mathbf v|}{|\mathbf v|}
sym: $P$: a point on the line; $\mathbf v$: its direction; $Q$: the point
when: Lines in space (or in the plane with third component 0).
why: Area of a parallelogram divided by its base gives its height.
ex: $Q(1,0,2)$ and the line through 0 along $\langle1,1,0\rangle$: $\frac3{\sqrt2}$.
rel: cross-product, line-3d
@ vector-derivative | Derivative of a vector function | Vectors
tex: \mathbf r'(t)=\langle x'(t),\,y'(t),\,z'(t)\rangle
sym: $\mathbf r(t)$: position at time $t$
when: Each component is differentiable.
why: Small displacement divided by small time. It is tangent to the path.
ex: $\langle t^3,\sin2t,e^{-t}\rangle'=\langle3t^2,2\cos2t,-e^{-t}\rangle$.
rel: unit-tangent, motion-vectors
@ unit-tangent | Unit tangent vector | Vectors
tex: \mathbf T(t)=\frac{\mathbf r'(t)}{|\mathbf r'(t)|}
sym: $\mathbf T$: direction of travel
when: $\mathbf r'(t)\ne\mathbf0$.
why: Velocity with its length scaled to 1.
ex: $\langle2t,t^2,2\rangle$ at 0: $\langle1,0,0\rangle$.
rel: tnb, curvature
@ motion-vectors | Motion in space | Vectors
tex: \mathbf v=\mathbf r'\qquad\mathbf a=\mathbf r''\qquad\text{speed}=|\mathbf v|
sym: $\mathbf r$: position; $\mathbf v$: velocity; $\mathbf a$: acceleration
when: For projectiles without air resistance $\mathbf a=\langle0,0,-g\rangle$.
why: Acceleration changes the length **or** the direction of the velocity.
ex: $\mathbf r=\langle t^2,t,2t\rangle$ at $t=1$: speed 3.
rel: motion-derivs, accel-components
@ arc-length-space | Arc length in space | Vectors
tex: L=\int_a^b|\mathbf r'(t)|\,dt
sym: $|\mathbf r'(t)|$: speed
when: $\mathbf r'$ is continuous and the curve is traced once.
why: Speed accumulated over time.
ex: Helix $\langle3\cos t,3\sin t,4t\rangle$, one turn: $10\pi$.
rel: param-length, line-integral-scalar
@ curvature | Curvature | Vectors
tex: \kappa=\frac{|\mathbf r'\times\mathbf r''|}{|\mathbf r'|^3}
sym: $\kappa$: how fast the direction turns per unit length
when: $\mathbf r'\ne\mathbf0$. For $y=f(x)$: $\frac{|f''|}{(1+f'^2)^{3/2}}$.
why: The best-fitting circle at the point has radius $\frac1\kappa$.
ex: A circle of radius $R$ has $\kappa=\frac1R$.
rel: tnb, accel-components
@ tnb | The TNB frame | Vectors
tex: \mathbf T=\frac{\mathbf r'}{|\mathbf r'|}\quad\mathbf N=\frac{\mathbf T'}{|\mathbf T'|}\quad\mathbf B=\mathbf T\times\mathbf N
sym: $\mathbf T$: forward; $\mathbf N$: to the inside of the bend; $\mathbf B$: perpendicular to both
when: $\mathbf r'\ne\mathbf0$ and $\mathbf T'\ne\mathbf0$.
why: A set of axes that travels with the point.
ex: For $\langle\cos t,\sin t,t\rangle$, $\mathbf N=\langle-\cos t,-\sin t,0\rangle$.
rel: curvature, unit-tangent
@ accel-components | Components of acceleration | Vectors
tex: a_T=\frac{\mathbf v\cdot\mathbf a}{|\mathbf v|}\qquad a_N=\frac{|\mathbf v\times\mathbf a|}{|\mathbf v|}=\kappa v^2
sym: $a_T$: change of speed; $a_N$: turning
when: $\mathbf v\neq\mathbf0$. $|\mathbf a|^2=a_T^2+a_N^2$.
why: Split $\mathbf a$ into parts along $\mathbf T$ and $\mathbf N$.
ex: $\mathbf v=\langle3,4,0\rangle,\mathbf a=\langle1,0,0\rangle$: $\frac35$ and $\frac45$.
rel: curvature, motion-vectors

@ level-curve | Level curves and surfaces | Multivariable calculus
tex: f(x,y)=k\qquad f(x,y,z)=k
sym: $k$: a constant value
when: Different values of $k$ give sets that never meet.
why: Like contour lines on a map: close together means steep.
ex: $x^2+4y^2=k$: ellipses.
rel: gradient-normal, quadric-list
@ multivar-limit | Limits in several variables | Multivariable calculus
tex: \lim_{(x,y)\to(a,b)}f(x,y)=L
sym: $(a,b)$: the point approached; $L$: the common limit
when: The values must approach $L$ along **every** path. Prove it with continuity, the squeeze theorem or polar coordinates.
why: In the plane there are infinitely many ways to arrive.
ex: $\frac{x^2y}{x^2+y^2}\to0$, since $|r\cos^2\theta\sin\theta|\le r$.
rel: two-path, limit-def
@ two-path | Two-path test | Multivariable calculus
tex: \lim_{C_1}f\ne\lim_{C_2}f\ \Rightarrow\ \lim f\text{ does not exist}
sym: $C_1,C_2$: two paths into the point
when: Only for showing that a limit does **not** exist. Agreement on many paths proves nothing.
why: A limit has to be the same from every direction.
ex: $\frac{xy}{x^2+y^2}$: 0 along $y=0$ but $\frac12$ along $y=x$.
rel: multivar-limit, one-sided
@ partial-def | Partial derivative | Multivariable calculus
tex: f_x(a,b)=\lim_{h\to0}\frac{f(a+h,b)-f(a,b)}h
sym: $f_x=\frac{\partial f}{\partial x}$: slope in the $x$-direction
when: Hold every other variable fixed.
why: Change one thing at a time and measure the response.
ex: $f=x^3y^2$: $f_x=3x^2y^2$, $f_y=2x^3y$.
rel: clairaut, gradient-def, derivative-def
@ clairaut | Clairaut's theorem | Multivariable calculus
tex: f_{xy}=f_{yx}
sym: $f_{xy}$: first $x$, then $y$
when: Both mixed partials are continuous near the point.
why: The order in which you take two small steps does not matter for a smooth surface.
ex: $f=x^2y^3$: both are $6xy^2$.
rel: partial-def, curl-grad-zero
@ tangent-plane | Tangent plane to a graph | Multivariable calculus
tex: z=f(a,b)+f_x(a,b)(x-a)+f_y(a,b)(y-b)
sym: $(a,b)$: the point; $f_x,f_y$: slopes there
when: $f$ is differentiable at $(a,b)$. Existence of the partials alone is not enough.
why: Two slopes, one in each direction, fix a plane.
ex: $x^2+2y^2$ at $(1,1)$: $z=2x+4y-3$.
rel: linearization-2d, gradient-normal
@ linearization-2d | Linearization in two variables | Multivariable calculus
tex: L(x,y)=f(a,b)+f_x(a,b)(x-a)+f_y(a,b)(y-b)\approx f(x,y)
sym: $(a,b)$: an easy nearby point
when: Close to $(a,b)$, with $f$ differentiable there.
why: Replace the surface by its tangent plane.
ex: $\sqrt{3.02^2+3.97^2}\approx4.988$.
rel: tangent-plane, linearization
@ total-differential | Total differential | Multivariable calculus
tex: dz=f_x\,dx+f_y\,dy
sym: $dx,dy$: small changes in the inputs
when: Small changes. For a worst-case error add the absolute values.
why: Each input contributes its own rate times its own change.
ex: Cylinder: $dV=2\pi rh\,dr+\pi r^2\,dh$.
rel: differential, chain-rule-multi
@ chain-rule-multi | Multivariable chain rule | Multivariable calculus
tex: \frac{dz}{dt}=\frac{\partial z}{\partial x}\frac{dx}{dt}+\frac{\partial z}{\partial y}\frac{dy}{dt}
sym: $x,y$: intermediate variables; $t$: final variable
when: $f$ is differentiable, and $x,y$ are differentiable in $t$.
why: Multiply along each branch of the tree, then add the branches.
ex: $z=x^2+y^2,\ x=\cos t,\ y=2t$: $-2\cos t\sin t+8t$.
rel: chain-rule, gradient-def
@ implicit-multi | Implicit differentiation with partials | Multivariable calculus
tex: \frac{dy}{dx}=-\frac{F_x}{F_y}\qquad\frac{\partial z}{\partial x}=-\frac{F_x}{F_z}
sym: $F(x,y)=0$ or $F(x,y,z)=0$: the equation
when: The denominator is not 0. In $F_x$ treat the variables as independent.
why: Differentiate $F=0$ with the chain rule and solve.
ex: $x^3+y^3=9$ at $(1,2)$: $-\frac3{12}=-\frac14$.
rel: implicit-rule, chain-rule-multi
@ jacobian | Jacobian determinant | Multivariable calculus
tex: \frac{\partial(x,y)}{\partial(u,v)}=\begin{vmatrix}x_u&x_v\\y_u&y_v\end{vmatrix}
sym: $x_u=\frac{\partial x}{\partial u}$ and so on
when: The map has continuous partials. Use the absolute value as an area factor.
why: A tiny square becomes a tiny parallelogram. This is the ratio of the areas.
ex: Polar coordinates: $r$.
rel: double-polar-formula, triple-product
@ gradient-def | Gradient | Multivariable calculus
tex: \nabla f=\langle f_x,\,f_y,\,f_z\rangle
sym: $\nabla$: "del"; two components for $f(x,y)$
when: The partial derivatives exist.
why: It points in the direction of steepest increase, and its length is that greatest rate.
ex: $x^2y+y^3$ at $(1,2)$: $\langle4,13\rangle$.
rel: directional-derivative, gradient-normal, gradient-field
@ directional-derivative | Directional derivative | Multivariable calculus
tex: D_{\mathbf u}f=\nabla f\cdot\mathbf u=|\nabla f|\cos\theta
sym: $\mathbf u$: a **unit** vector; $\theta$: angle between $\mathbf u$ and $\nabla f$
when: $f$ is differentiable. Normalise the direction first.
why: It is the slope when you walk in the direction $\mathbf u$.
ex: $x^2+xy$ at $(1,2)$ along $\langle3,4\rangle$: $\frac{16}5$.
rel: gradient-def, unit-vector
@ gradient-normal | The gradient is normal to level sets | Multivariable calculus
tex: \nabla F(P_0)\cdot\langle x-x_0,\,y-y_0,\,z-z_0\rangle=0
sym: $F(x,y,z)=k$: a level surface through $P_0(x_0,y_0,z_0)$
when: $\nabla F(P_0)\ne\mathbf0$. This is the tangent plane. The normal line is $\mathbf r_0+t\nabla F$.
why: Along the level set $F$ does not change, so the direction of greatest change is at right angles to it.
ex: $x^2+2y^2+3z^2=6$ at $(1,1,1)$: $x+2y+3z=6$.
rel: tangent-plane, lagrange
@ second-partials-test | Second derivative test in two variables | Multivariable calculus
tex: D=f_{xx}f_{yy}-f_{xy}^2:\quad D>0,f_{xx}>0\ \min\quad D>0,f_{xx}<0\ \max\quad D<0\ \text{saddle}
sym: Second partials at a point with $\nabla f=\mathbf0$
when: The second partials are continuous. $D=0$ gives no conclusion.
why: $D>0$ means the surface bends the same way in every direction.
ex: $x^3-3xy+y^3$: saddle at $(0,0)$, minimum at $(1,1)$.
rel: second-derivative-test, gradient-def
@ lagrange | Lagrange multipliers | Multivariable calculus
tex: \nabla f=\lambda\nabla g,\qquad g=k
sym: $f$: function to optimise; $g=k$: constraint; $\lambda$: multiplier
when: $\nabla g\neq\mathbf0$ on the constraint and an extremum exists. Compare $f$ at all solutions.
why: At the best point the level curve of $f$ just touches the constraint, so their normals are parallel.
ex: $x+2y$ on $x^2+y^2=5$: maximum 5 at $(1,2)$.
rel: gradient-normal, second-partials-test
@ double-integral | Double integral | Multivariable calculus
tex: \iint_Rf(x,y)\,dA=\lim\sum_i\sum_jf(x_{ij}^*,y_{ij}^*)\,\Delta A
sym: $R$: region; $\Delta A$: area of a small tile
when: The limit exists, for example for continuous $f$ on a closed bounded region with a piecewise smooth edge.
why: Add up thin columns standing on tiles.
ex: $\iint(16-x^2-2y^2)\,dA$ on $[0,2]^2$: 48.
rel: fubini, definite-integral
@ fubini | Fubini's theorem | Multivariable calculus
tex: \iint_Rf\,dA=\int_a^b\int_c^df\,dy\,dx=\int_c^d\int_a^bf\,dx\,dy
sym: $R=[a,b]\times[c,d]$: a rectangle
when: $f$ is continuous on $R$. On other regions the limits must be rewritten when you change the order.
why: Add the tiles row by row or column by column. The total is the same.
ex: $\int_0^2\int_0^1(x+3y^2)\,dy\,dx=4$.
rel: double-integral, type-regions
@ type-regions | Integrals over general regions | Multivariable calculus
tex: \int_a^b\int_{g_1(x)}^{g_2(x)}f\,dy\,dx\qquad\int_c^d\int_{h_1(y)}^{h_2(y)}f\,dx\,dy
sym: $g_1,g_2$: lower and upper edges; $h_1,h_2$: left and right edges
when: Outer limits are constants. Sketch the region before you reverse the order.
why: A strip enters at one edge and leaves at the other.
ex: $\int_0^1\int_y^1\frac{\sin x}x\,dx\,dy=\int_0^1\sin x\,dx$.
rel: fubini, triple-integral
@ double-polar-formula | Double integral in polar coordinates | Multivariable calculus
tex: \iint_Rf\,dA=\int_\alpha^\beta\int_{h_1(\theta)}^{h_2(\theta)}f(r\cos\theta,r\sin\theta)\,r\,dr\,d\theta
sym: $r$: the Jacobian factor
when: $0\le h_1\le h_2$ and the region is covered once. Good for discs and for $x^2+y^2$.
why: A polar tile measures $dr$ by $r\,d\theta$.
ex: Volume under $4-x^2-y^2$: $8\pi$.
rel: jacobian, polar-area, cylindrical-volume
@ mass-2d | Mass and balance of a plate | Multivariable calculus
tex: m=\iint_R\rho\,dA\qquad\bar x=\frac1m\iint_Rx\rho\,dA\qquad\bar y=\frac1m\iint_Ry\rho\,dA
sym: $\rho(x,y)$: density per unit area
when: Divide by the **mass**, not the area, when the density varies.
why: Average position weighted by mass.
ex: Triangle $x,y\ge0,\ x+y\le1$ with $\rho=1+x$: $\bar x=\frac38$.
rel: center-mass, mass-3d
@ average-2d | Average over a region | Multivariable calculus
tex: f_{\text{avg}}=\frac1{A(R)}\iint_Rf\,dA
sym: $A(R)$: area of the region
when: $f$ is integrable on $R$.
why: Total divided by size.
ex: Average distance from the centre of a disc of radius $a$: $\frac23a$.
rel: average-value, double-integral
@ triple-integral | Triple integral | Multivariable calculus
tex: \iiint_Ef\,dV=\iint_D\left[\int_{u_1(x,y)}^{u_2(x,y)}f\,dz\right]dA
sym: $E$: solid; $D$: its shadow on the $xy$-plane; $u_1,u_2$: bottom and top surfaces
when: Inner limits may use both outer variables, middle limits only the outermost.
why: Shoot a ray through the solid over each point of its shadow.
ex: $\iiint z\,dV$ over $x+y+z\le1$ in the first octant: $\frac1{24}$.
rel: type-regions, cylindrical-volume, spherical-volume
@ cylindrical-volume | Volume element in cylindrical coordinates | Multivariable calculus
tex: dV=r\,dz\,dr\,d\theta
sym: $r$: distance from the axis
when: $r\ge0$. Good for cylinders and paraboloids.
why: A polar tile times a height.
ex: Between $z=x^2+y^2$ and $z=8-x^2-y^2$: $16\pi$.
rel: double-polar-formula, spherical-volume
@ spherical-volume | Volume element in spherical coordinates | Multivariable calculus
tex: dV=\rho^2\sin\varphi\,d\rho\,d\varphi\,d\theta
sym: $\rho$: distance from the origin; $\varphi$: angle from the positive $z$-axis
when: $0\le\varphi\le\pi$. Good for balls and cones.
why: The block has edges $d\rho$, $\rho\,d\varphi$ and $\rho\sin\varphi\,d\theta$.
ex: Ball of radius $R$: $\frac43\pi R^3$.
rel: spherical-conversion, jacobian
@ mass-3d | Mass and balance of a solid | Multivariable calculus
tex: m=\iiint_E\delta\,dV\qquad\bar z=\frac1m\iiint_Ez\,\delta\,dV
sym: $\delta(x,y,z)$: density per unit volume
when: Similar formulas give $\bar x,\bar y$.
why: Average height weighted by mass.
ex: Uniform half ball of radius $R$: $\bar z=\frac{3R}8$.
rel: mass-2d, triple-integral

@ vector-field-def | Vector field | Vector calculus
tex: \mathbf F(x,y,z)=P\,\mathbf i+Q\,\mathbf j+R\,\mathbf k
sym: $P,Q,R$: component functions
when: One vector is attached to each point of the domain.
why: Like wind: at every place a direction and a strength.
ex: $\langle-y,x\rangle$ rotates anticlockwise about the origin.
rel: gradient-field, curl-def, divergence-def
@ gradient-field | Gradient field | Vector calculus
tex: \mathbf F=\nabla f
sym: $f$: potential function
when: Not every field is a gradient. Test it first.
why: The arrows point uphill on the landscape $f$ and cross its level curves at right angles.
ex: $f=x^2-y^2$ gives $\langle2x,-2y\rangle$.
rel: gradient-def, conservative-test, ftli
@ line-integral-scalar | Scalar line integral | Vector calculus
tex: \int_Cf\,ds=\int_a^bf(\mathbf r(t))\,|\mathbf r'(t)|\,dt
sym: $C$: curve $\mathbf r(t)$, $a\le t\le b$; $ds$: arc length element
when: Independent of direction and of parametrisation. The curve is traced once.
why: The area of a curtain standing on the curve, or the mass of a wire.
ex: Half circle of radius 2 with density $y$: 8.
rel: arc-length-space, line-integral-vector
@ line-integral-vector | Line integral of a vector field | Vector calculus
tex: \int_C\mathbf F\cdot d\mathbf r=\int_a^b\mathbf F(\mathbf r(t))\cdot\mathbf r'(t)\,dt
sym: $\mathbf F$: field; $\mathbf r(t)$: path
when: Reversing the direction changes the sign.
why: Only the part of the force along the path does work.
ex: $\langle xy,y\rangle$ along $y=x^2$ from 0 to 1: $\frac34$.
rel: ftli, work-integral, stokes
@ ftli | Fundamental Theorem for Line Integrals | Vector calculus
tex: \int_C\nabla f\cdot d\mathbf r=f(B)-f(A)
sym: $A,B$: start and end of $C$
when: $\nabla f$ is continuous on a region containing the piecewise smooth curve $C$.
why: Add up all the small rises and you get the total rise. The path does not matter.
ex: $f=x^2y+y^3$ from $(1,0)$ to $(2,1)$: 5.
rel: ftc2, conservative-test, stokes
@ conservative-test | Test for conservative fields | Vector calculus
tex: P_y=Q_x\ \text{(plane)}\qquad\nabla\times\mathbf F=\mathbf0\ \text{(space)}
sym: $P,Q$: components
when: Sufficient only on a **simply connected** region (no holes), with continuous partials.
why: If $\mathbf F=\nabla f$, this is Clairaut's theorem.
ex: $\langle2xy,x^2+3y^2\rangle$ passes, with $f=x^2y+y^3$.
rel: ftli, clairaut, curl-def
@ greens-circulation | Green's theorem, circulation form | Vector calculus
tex: \oint_CP\,dx+Q\,dy=\iint_D\left(\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}\right)dA
sym: $C$: simple closed boundary of $D$, with $D$ on the left; $P,Q$: components
when: $C$ is piecewise smooth and positively oriented, and $P,Q$ have continuous partials on **all** of $D$.
why: Swirls on shared inner edges cancel. Only the circulation around the outside is left.
ex: $\oint-y\,dx+x\,dy=2\cdot\text{Area}$.
rel: stokes, greens-flux, green-area
@ greens-flux | Green's theorem, flux form | Vector calculus
tex: \oint_C\mathbf F\cdot\mathbf n\,ds=\iint_D\left(\frac{\partial P}{\partial x}+\frac{\partial Q}{\partial y}\right)dA
sym: $\mathbf n$: outward unit normal
when: Same conditions as the circulation form.
why: What flows out through the edge equals what is produced inside.
ex: $\langle3x,2y\rangle$ across $x^2+y^2=4$: $20\pi$.
rel: divergence-theorem, greens-circulation
@ green-area | Area from a boundary integral | Vector calculus
tex: A=\frac12\oint_C(x\,dy-y\,dx)
sym: $C$: positively oriented simple closed curve
when: The curve is piecewise smooth. For polygons it becomes the "shoelace" formula.
why: Choose a field with $Q_x-P_y=1$ in Green's theorem.
ex: Ellipse: $\pi ab$.
rel: greens-circulation, param-area
@ surface-normal | Normal to a parametric surface | Vector calculus
tex: \mathbf r_u\times\mathbf r_v
sym: $\mathbf r_u,\mathbf r_v$: tangent vectors along the parameter curves
when: The surface is smooth where this is not $\mathbf0$.
why: Two tangent directions span the tangent plane. Their cross product is perpendicular to it.
ex: For $z=g(x,y)$: $\langle-g_x,-g_y,1\rangle$.
rel: cross-product, surface-area-param
@ surface-area-param | Area of a parametric surface | Vector calculus
tex: A=\iint_D|\mathbf r_u\times\mathbf r_v|\,du\,dv
sym: $D$: parameter region
when: The surface is covered once. For a graph the factor is $\sqrt{1+g_x^2+g_y^2}$.
why: A small parameter square becomes a small parallelogram.
ex: $z=x^2+y^2$ below $z=2$: $\frac{13\pi}3$.
rel: surface-normal, surface-area
@ surface-integral-scalar | Scalar surface integral | Vector calculus
tex: \iint_Sf\,dS=\iint_Df(\mathbf r(u,v))\,|\mathbf r_u\times\mathbf r_v|\,du\,dv
sym: $dS$: surface area element
when: On a sphere of radius $a$, $dS=a^2\sin\varphi\,d\varphi\,d\theta$. No orientation is needed.
why: Mass of a thin curved sheet with density $f$.
ex: $\iint z^2dS$ over the unit sphere: $\frac{4\pi}3$.
rel: flux-integral, surface-area-param
@ flux-integral | Flux integral | Vector calculus
tex: \iint_S\mathbf F\cdot d\mathbf S=\iint_D\mathbf F\cdot(\mathbf r_u\times\mathbf r_v)\,du\,dv
sym: $\mathbf F$: flow; the cross product must point to the chosen side
when: $S$ is orientable. Closed surfaces are oriented outward by convention.
why: Only the part of the flow perpendicular to the surface gets through.
ex: $\langle0,0,3\rangle$ up through a disc of radius 2: $12\pi$.
rel: flux-graph, divergence-theorem
@ flux-graph | Flux through a graph | Vector calculus
tex: \iint_S\mathbf F\cdot d\mathbf S=\iint_D(-Pg_x-Qg_y+R)\,dA
sym: $z=g(x,y)$ over $D$; $P,Q,R$: components of the field
when: Upward orientation. For downward change the sign.
why: The upward normal of a graph is $\langle-g_x,-g_y,1\rangle$.
ex: $\langle x,y,z\rangle$ through $z=1-x^2-y^2$, $z\ge0$: $\frac{3\pi}2$.
rel: flux-integral, surface-normal
@ curl-def | Curl | Vector calculus
tex: \nabla\times\mathbf F=\langle R_y-Q_z,\ P_z-R_x,\ Q_x-P_y\rangle
sym: $P,Q,R$: components of $\mathbf F$
when: The partial derivatives exist. The result is a **vector**.
why: The axis and speed of rotation of a tiny paddle wheel in the flow.
ex: $\langle z,x,y\rangle$ has curl $\langle1,1,1\rangle$.
rel: stokes, divergence-def, curl-grad-zero
@ divergence-def | Divergence | Vector calculus
tex: \nabla\cdot\mathbf F=P_x+Q_y+R_z
sym: $P,Q,R$: components of $\mathbf F$
when: The partial derivatives exist. The result is a **number** at each point.
why: Net outflow per unit volume: positive at sources, negative at sinks.
ex: $\langle x,y,z\rangle$ has divergence 3.
rel: divergence-theorem, curl-def
@ curl-grad-zero | Two zero identities | Vector calculus
tex: \nabla\times(\nabla f)=\mathbf0\qquad\nabla\cdot(\nabla\times\mathbf F)=0
sym: $f$: scalar field; $\mathbf F$: vector field
when: Second partial derivatives are continuous.
why: Mixed partials cancel. Geometrically: a boundary has no boundary.
ex: A field with divergence 1 cannot be a curl.
rel: clairaut, stokes, divergence-theorem
@ stokes | Stokes' theorem | Vector calculus
tex: \oint_C\mathbf F\cdot d\mathbf r=\iint_S(\nabla\times\mathbf F)\cdot d\mathbf S
sym: $C$: boundary curve of the oriented surface $S$; directions are linked by the right-hand rule
when: $S$ is piecewise smooth, $C$ is simple, closed and piecewise smooth, and $\mathbf F$ has continuous partials near $S$.
why: Swirls cancel along shared edges, so only the rim is left. Any surface with that rim gives the same answer.
ex: $\langle z,x,y\rangle$ around the unit circle in $z=0$: $\pi$.
rel: greens-circulation, divergence-theorem, ftc2
@ divergence-theorem | Divergence theorem | Vector calculus
tex: \iint_S\mathbf F\cdot d\mathbf S=\iiint_E\nabla\cdot\mathbf F\,dV
sym: $S$: closed surface around the solid $E$, oriented outward
when: $S$ is piecewise smooth and $\mathbf F$ has continuous partials on **all** of $E$.
why: Flow between neighbouring cells cancels. What is produced inside must leave through the skin.
ex: $\langle x^3,y^3,z^3\rangle$ out of the unit sphere: $\frac{12\pi}5$.
rel: greens-flux, stokes, ftc2
