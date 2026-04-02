package port

import "github.com/project/backend/domain/entity"

type UserRepository interface {
	FindByUsername(username string) (*entity.User, error)
	Create(user *entity.User) error
}
