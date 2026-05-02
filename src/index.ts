import type { Core } from '@strapi/strapi';

export default {
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    // Auto-grant public read permissions
    try {
      const publicRole = await strapi
        .query('plugin::users-permissions.role')
        .findOne({ where: { type: 'public' } });

      if (publicRole) {
        const apis = ['api::project.project', 'api::blog.blog', 'api::category.category', 'api::skill.skill', 'api::profile.profile'];
        for (const api of apis) {
          const actions = ['find', 'findOne'];
          for (const action of actions) {
            const actionString = `${api}.${action}`;
            const existingPermission = await strapi
              .query('plugin::users-permissions.permission')
              .findOne({ where: { role: publicRole.id, action: actionString } });
            
            if (!existingPermission) {
              await strapi.query('plugin::users-permissions.permission').create({
                data: {
                  action: actionString,
                  role: publicRole.id,
                },
              });
            }
          }
        }
      }
    } catch (error) {
      console.log('Error setting public permissions', error);
    }

  },
};
