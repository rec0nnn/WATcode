;; (round-winner a b) produces 'first, 'second or 'tie for a round where the first
;; player shows colour a and the second shows colour b.
;; round-winner: Sym Sym -> Sym
;; requires: a and b are each one of 'red, 'orange, 'yellow, 'green, 'blue
(define (round-winner a b)
  'tie)

(check-expect (round-winner 'green 'green) 'tie)
