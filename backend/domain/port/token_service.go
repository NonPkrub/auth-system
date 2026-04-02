package port

import "github.com/project/backend/domain/entity"

type TokenService interface {
	Generate(user *entity.User) (string, error)
}
