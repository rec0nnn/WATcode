;; count-longer: (listof Str) Nat -> Nat
(define (count-longer words k)
  (cond [(empty? words) 0]
        [(> (string-length (first words)) k)
         (+ 1 (count-longer (rest words) k))]
        [else (count-longer (rest words) k)]))

(check-expect (count-longer empty 5) 0)
(check-expect (count-longer (list "tea" "biscuit" "jam" "crumpet") 3) 2)
