;; (skip-spaces cs) drops the spaces at the front of cs.
;; skip-spaces: (listof Char) -> (listof Char)
(define (skip-spaces cs)
  (cond [(empty? cs) empty]
        [(char=? (first cs) #\space) (skip-spaces (rest cs))]
        [else cs]))

;; (first-word cs) produces the characters of cs before its first space.
;; first-word: (listof Char) -> (listof Char)
(define (first-word cs)
  (cond [(empty? cs) empty]
        [(char=? (first cs) #\space) empty]
        [else (cons (first cs) (first-word (rest cs)))]))

;; (after-word cs) produces what is left of cs from its first space on.
;; after-word: (listof Char) -> (listof Char)
(define (after-word cs)
  (cond [(empty? cs) empty]
        [(char=? (first cs) #\space) cs]
        [else (after-word (rest cs))]))

;; split-words: (listof Char) -> (listof Str)
;; Terminates: each call either stops or removes a non-empty word from the line.
(define (split-words cs)
  (local [(define start (skip-spaces cs))]
    (cond [(empty? start) empty]
          [else (cons (list->string (first-word start))
                      (split-words (after-word start)))])))

(check-expect (skip-spaces (string->list "  a ")) (string->list "a "))
(check-expect (first-word (string->list "ab c")) (string->list "ab"))
(check-expect (after-word (string->list "ab c")) (string->list " c"))
(check-expect (split-words empty) empty)
(check-expect (split-words (string->list "  go   north ")) (list "go" "north"))
