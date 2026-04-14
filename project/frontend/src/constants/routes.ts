export const ROUTES = {
  login: '/login',
  home: '/home',
  notice: '/notice',
  todolist: '/todolist',
  weather: '/weather',
  users: {
    index: '/users',
    id: '/users/:userId',
    getLinkById: (userId: string) => `/users/${userId}`,
  },
};
