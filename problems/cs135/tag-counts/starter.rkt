;; (tag-counts tags) produces each different tag in tags with how many times it appears,
;;   most frequent first, ties in alphabetical order.
;; tag-counts: (listof Str) -> (listof (list Str Nat))
(define (tag-counts tags)
  empty)

(check-expect (tag-counts empty) empty)
