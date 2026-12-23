;; (largest lon) produces the maximum of lon.
;; largest: (listof Num) -> Num
;; requires: lon is non-empty
(define (largest lon)
  (cond [(empty? (rest lon)) (first lon)]
        [else (max (first lon) (largest (rest lon)))]))

;; (bigger x r) produces the larger of x and r, where r may be false.
;; bigger: Num (anyof Num false) -> Num
(define (bigger x r)
  (cond [(false? r) x]
        [else (max x r)]))

;; (largest-below b lon) produces the largest number in lon smaller than b, or false.
;; largest-below: Num (listof Num) -> (anyof Num false)
(define (largest-below b lon)
  (cond [(empty? lon) false]
        [(>= (first lon) b) (largest-below b (rest lon))]
        [else (bigger (first lon) (largest-below b (rest lon)))]))

;; second-largest: (listof Num) -> (anyof Num false)
(define (second-largest lon)
  (cond [(empty? lon) false]
        [else (largest-below (largest lon) lon)]))

(check-expect (second-largest (list 4 9 2 9 7)) 7)
(check-expect (second-largest (list 3 3)) false)
