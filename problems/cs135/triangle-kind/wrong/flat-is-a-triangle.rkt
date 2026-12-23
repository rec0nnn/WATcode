;; Uses > where >= is needed, so sides that lie flat (2 + 3 = 5) count as a triangle.
(define (impossible? a b c)
  (or (> a (+ b c))
      (> b (+ a c))
      (> c (+ a b))))

(define (triangle-kind a b c)
  (cond [(impossible? a b c) 'impossible]
        [(and (= a b) (= b c)) 'equilateral]
        [(or (= a b) (= b c) (= a c)) 'isosceles]
        [else 'scalene]))

(check-expect (triangle-kind 3 4 5) 'scalene)
