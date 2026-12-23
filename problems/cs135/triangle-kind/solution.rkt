;; (impossible? a b c) produces true if some side is at least the sum of the other two.
;; impossible?: Num Num Num -> Bool
(define (impossible? a b c)
  (or (>= a (+ b c))
      (>= b (+ a c))
      (>= c (+ a b))))

;; triangle-kind: Num Num Num -> Sym
(define (triangle-kind a b c)
  (cond [(impossible? a b c) 'impossible]
        [(and (= a b) (= b c)) 'equilateral]
        [(or (= a b) (= b c) (= a c)) 'isosceles]
        [else 'scalene]))

(check-expect (triangle-kind 3 4 5) 'scalene)
(check-expect (triangle-kind 2 2 5) 'impossible)
