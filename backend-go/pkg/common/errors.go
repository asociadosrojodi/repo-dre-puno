package common

type ApiFailure struct {
	HttpCode    int
	Message     string
	OriginalErr error
}
