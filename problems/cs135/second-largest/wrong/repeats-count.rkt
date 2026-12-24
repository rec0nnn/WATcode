;; Removes one copy of the maximum and takes the largest of the rest, so a repeated maximum
;; is reported as the second largest.
(define (largest lon)
  (cond [(empty? (rest lon)) (first lon)]
        [else (max (first lon) (largest (rest lon)))]))

(define (remove-one x lon)
  (cond [(empty? lon) empty]
        [(= x (first lon)) (rest lon)]
        [else (cons (first lon) (remove-one x (rest lon)))]))

(define (second-largest lon)
  (cond [(empty? lon) false]
        [(empty? (rest lon)) false]
        [else (largest (remove-one (largest lon) lon))]))

(check-expect (second-largest (list 4 9 2 7)) 7)
