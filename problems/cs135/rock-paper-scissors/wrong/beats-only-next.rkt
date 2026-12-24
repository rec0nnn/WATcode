;; Thinks a colour beats only the one colour right after it.
(define (position c)
  (cond [(symbol=? c 'red) 0]
        [(symbol=? c 'orange) 1]
        [(symbol=? c 'yellow) 2]
        [(symbol=? c 'green) 3]
        [else 4]))

(define (round-winner a b)
  (cond [(symbol=? a b) 'tie]
        [(= (modulo (- (position b) (position a)) 5) 1) 'first]
        [else 'second]))
