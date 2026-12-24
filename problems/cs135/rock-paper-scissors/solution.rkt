;; (position c) produces where colour c sits on the wheel, from 0 to 4.
;; position: Sym -> Nat
(define (position c)
  (cond [(symbol=? c 'red) 0]
        [(symbol=? c 'orange) 1]
        [(symbol=? c 'yellow) 2]
        [(symbol=? c 'green) 3]
        [else 4]))

;; (steps-after a b) produces how many steps past a, going around the wheel, b sits.
;; steps-after: Sym Sym -> Nat
(define (steps-after a b)
  (modulo (- (position b) (position a)) 5))

;; round-winner: Sym Sym -> Sym
(define (round-winner a b)
  (cond [(symbol=? a b) 'tie]
        [(<= (steps-after a b) 2) 'first]
        [else 'second]))

(check-expect (position 'yellow) 2)
(check-expect (round-winner 'blue 'orange) 'first)
(check-expect (round-winner 'orange 'red) 'second)
(check-expect (round-winner 'green 'green) 'tie)
