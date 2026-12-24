;; Uses remainder, which stays negative, so every backwards difference looks like a win.
(define (position c)
  (cond [(symbol=? c 'red) 0]
        [(symbol=? c 'orange) 1]
        [(symbol=? c 'yellow) 2]
        [(symbol=? c 'green) 3]
        [else 4]))

(define (round-winner a b)
  (cond [(symbol=? a b) 'tie]
        [(<= (remainder (- (position b) (position a)) 5) 2) 'first]
        [else 'second]))
