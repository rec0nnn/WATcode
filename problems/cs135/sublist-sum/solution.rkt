;; (ride-from gaps d) produces true if a ride that starts at the first station of gaps is
;; exactly d long. Gaps are positive, so it stops as soon as the ride is too long.
;; ride-from: (listof Nat) Int -> Bool
(define (ride-from gaps d)
  (cond [(empty? gaps) false]
        [(= (first gaps) d) true]
        [(> (first gaps) d) false]
        [else (ride-from (rest gaps) (- d (first gaps)))]))

;; exact-ride?: (listof Nat) Nat -> Bool
(define (exact-ride? gaps d)
  (cond [(empty? gaps) false]
        [else (or (ride-from gaps d)
                  (exact-ride? (rest gaps) d))]))

(check-expect (ride-from (list 2 5 1 3) 8) true)
(check-expect (ride-from (list 5 1 3) 4) false)
(check-expect (exact-ride? (list 2 5 1 3) 10) false)
(check-expect (exact-ride? (list 2 5 1 3) 9) true)
